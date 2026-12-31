// === 队伍云端同步模块 (Supabase REST API) ===
// 不依赖 supabase-js SDK，直接用 fetch 访问 REST 端点，避免 CDN 被墙/拦截

const SUPABASE_URL = 'https://kdyqrussqwcexcdxfcxd.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtkeXFydXNzcXdjZXhjZHhmY3hkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxOTc2MzMsImV4cCI6MjExMTc3MzYzM30.pr003vyzdoncPC36x1kfrPLxxLA3vWsUrbcx3OhgxCQ';
const REST_BASE = SUPABASE_URL + '/rest/v1';

function getHeaders(prefer) {
  const h = {
    'apikey': SUPABASE_KEY,
    'Authorization': 'Bearer ' + SUPABASE_KEY,
    'Content-Type': 'application/json'
  };
  if (prefer) h['Prefer'] = prefer;
  return h;
}

async function supabaseFetch(path, options) {
  const url = REST_BASE + path;
  const res = await fetch(url, options);
  if (!res.ok) {
    let msg = res.status + ' ' + res.statusText;
    try {
      const err = await res.json();
      msg = err.message || err.error || msg;
      if (err.code) msg = `[${err.code}] ${msg}`;
    } catch {}
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  // 204 No Content（upsert return=minimal）
  if (res.status === 204) return null;
  // 空 body
  const text = await res.text();
  if (!text) return null;
  return JSON.parse(text);
}

// 通用 upsert（插入或更新）
// 必须带 on_conflict=id，否则 PostgREST 无法确定冲突目标，返回 409
async function upsertRow(table, payload) {
  return supabaseFetch(`/${table}?on_conflict=id`, {
    method: 'POST',
    headers: getHeaders('resolution=merge-duplicates, return=minimal'),
    body: JSON.stringify(payload)
  });
}

// 按 id 查询单行
// 用 Accept: application/json 返回数组，兼容 0 行匹配（不返回 406）
async function selectById(table, columns, id) {
  const res = await supabaseFetch(`/${table}?select=${encodeURIComponent(columns)}&id=eq.${encodeURIComponent(id)}`, {
    method: 'GET',
    headers: {
      ...getHeaders(),
      'Accept': 'application/json'
    }
  });
  // 返回数组时取第一行，无数据返回 null
  if (Array.isArray(res)) return res.length > 0 ? res[0] : null;
  return res;
}

// 生成云端key: preset_p1_s0
function getCloudKey(player, slot) {
  return `preset_p${player}_s${slot}`;
}

// 上传队伍到云端（存预设时调用）
async function uploadPreset(player, slot, ids) {
  const key = getCloudKey(player, slot);
  const payload = {
    id: key,
    player1: JSON.stringify(ids),
    player2: JSON.stringify([]),
  };
  try {
    await upsertRow('teams', payload);
    return { success: true };
  } catch (e) {
    console.error('上传队伍失败:', e.message);
    return { success: false, error: e.message };
  }
}

// 从云端拉取队伍（取预设时调用）
async function downloadPreset(player, slot) {
  const key = getCloudKey(player, slot);
  try {
    const data = await selectById('teams', 'player1', key);
    if (!data) return { success: false, error: '云端无此预设' };
    const ids = typeof data.player1 === 'string' ? JSON.parse(data.player1) : data.player1;
    if (!Array.isArray(ids) || ids.length === 0) {
      return { success: false, error: '云端预设为空' };
    }
    return { success: true, ids: ids };
  } catch (e) {
    if (e.status === 404 || e.message.includes('PGRST116')) {
      return { success: false, error: '云端无此预设' };
    }
    console.error('拉取队伍失败:', e.message);
    return { success: false, error: e.message };
  }
}

// 上传胜场数据到云端
// win_counts 表同时存储保底次数（__pity__ 键），上传时必须合并保留
const PITY_STORE_KEY = '__pity__';

// win_counts 表的读-改-写串行锁，防止并发覆盖
let _winCountsLock = Promise.resolve();
function withWinCountsLock(fn) {
  const run = _winCountsLock.then(fn, fn);
  _winCountsLock = run.then(() => {}, () => {});
  return run;
}

async function uploadWinCounts(wins, pityReset) {
  return withWinCountsLock(async () => {
    try {
      // 读取云端现有数据（胜场+保底）
      let cloudData = {};
      try {
        const existing = await selectById('win_counts', 'counts', 'global');
        if (existing) {
          cloudData = typeof existing.counts === 'string' ? JSON.parse(existing.counts) : (existing.counts || {});
        }
      } catch {}
      // 合并：胜场取较大值，保底次数取较大值（保留真实累计次数）
      // 特殊：pityReset=true 时保底强制为0（中奖重置，覆盖云端任何值）
      const merged = { ...cloudData };
      for (const key of Object.keys(wins)) {
        if (key === PITY_STORE_KEY) {
          if (pityReset) {
            // 中奖重置：强制为本地值（0），覆盖云端
            merged[key] = wins[key];
          } else {
            // 递增上传：取较大值，保留真实的累计保底次数
            const localVal = parseInt(wins[key], 10) || 0;
            const cloudVal = parseInt(cloudData[key], 10) || 0;
            merged[key] = Math.max(localVal, cloudVal);
          }
          continue;
        }
        const localVal = parseInt(wins[key], 10) || 0;
        const cloudVal = parseInt(cloudData[key], 10) || 0;
        merged[key] = Math.max(localVal, cloudVal);
      }
      await upsertRow('win_counts', { id: 'global', counts: JSON.stringify(merged) });
      return { success: true };
    } catch (e) {
      console.error('上传胜场失败:', e.message);
      return { success: false, error: e.message };
    }
  });
}

// 从云端拉取胜场数据
async function downloadWinCounts() {
  try {
    const data = await selectById('win_counts', 'counts', 'global');
    if (!data) return { success: false, error: '云端无胜场数据' };
    const counts = typeof data.counts === 'string' ? JSON.parse(data.counts) : data.counts;
    return { success: true, counts };
  } catch (e) {
    if (e.status === 404 || e.message.includes('PGRST116')) {
      return { success: false, error: '云端无胜场数据' };
    }
    console.error('拉取胜场失败:', e.message);
    return { success: false, error: e.message };
  }
}

// === 徽章数据存储 ===
// 云端没有独立的徽章表（badge_data 不存在），因此把徽章存进 exp_data 表的
// __badges__ 特殊键，与经验数据共用同一行记录，实现"徽章+经验"同步上传
const BADGES_STORE_KEY = '__badges__';

// exp_data 表的读-改-写必须串行化，否则并发上传会互相覆盖
let _expDataLock = Promise.resolve();
function withExpDataLock(fn) {
  const run = _expDataLock.then(fn, fn);
  // 无论成功失败都继续释放锁
  _expDataLock = run.then(() => {}, () => {});
  return run;
}

// 上传经验数据到云端
// 注意：exp_data 表同时存放徽章（__badges__ 键），上传时必须保留徽章部分
// 且必须与云端现有经验合并（取较大值），避免多设备互相覆盖
async function uploadExpData(expData) {
  return withExpDataLock(async () => {
    try {
      // 读取云端现有数据（经验+徽章）
      let cloudData = {};
      try {
        const existing = await selectById('exp_data', 'data', 'global');
        if (existing) {
          cloudData = typeof existing.data === 'string' ? JSON.parse(existing.data) : (existing.data || {});
        }
      } catch {}
      // 合并：经验取较大值，徽章保留
      const merged = { ...cloudData };
      for (const key of Object.keys(expData)) {
        if (key === BADGES_STORE_KEY) {
          // 徽章交给 uploadBadges 处理，这里保留云端值
          continue;
        }
        const localVal = parseFloat(expData[key]) || 0;
        const cloudVal = parseFloat(cloudData[key]) || 0;
        merged[key] = Math.max(localVal, cloudVal);
      }
      // 保留云端徽章（如果本地没传徽章）
      if (cloudData[BADGES_STORE_KEY] && !expData[BADGES_STORE_KEY]) {
        merged[BADGES_STORE_KEY] = cloudData[BADGES_STORE_KEY];
      }
      await upsertRow('exp_data', { id: 'global', data: JSON.stringify(merged) });
      return { success: true };
    } catch (e) {
      console.error('上传经验数据失败:', e.message);
      return { success: false, error: e.message };
    }
  });
}

// 从云端拉取经验数据
async function downloadExpData() {
  try {
    const data = await selectById('exp_data', 'data', 'global');
    if (!data) return { success: false, error: '云端无经验数据' };
    const expData = typeof data.data === 'string' ? JSON.parse(data.data) : data.data;
    return { success: true, expData };
  } catch (e) {
    if (e.status === 404 || e.message.includes('PGRST116')) {
      return { success: false, error: '云端无经验数据' };
    }
    console.error('拉取经验数据失败:', e.message);
    return { success: false, error: e.message };
  }
}

// 从 exp_data 表中读取徽章数据
async function downloadBadges() {
  try {
    const data = await selectById('exp_data', 'data', 'global');
    if (!data) return { success: false, error: '云端无徽章数据' };
    const parsed = typeof data.data === 'string' ? JSON.parse(data.data) : (data.data || {});
    const badges = parsed[BADGES_STORE_KEY];
    if (!badges) return { success: false, error: '云端无徽章数据' };
    return { success: true, badgeData: badges };
  } catch (e) {
    if (e.status === 404 || e.message.includes('PGRST116')) {
      return { success: false, error: '云端无徽章数据' };
    }
    console.error('拉取徽章数据失败:', e.message);
    return { success: false, error: e.message };
  }
}

// 上传徽章数据到云端（合并进 exp_data 同一行，不覆盖经验数据）
async function uploadBadges(badgeData) {
  return withExpDataLock(async () => {
    try {
      // 先读现有数据，保留经验部分
      let merged = {};
      const existing = await selectById('exp_data', 'data', 'global');
      if (existing) {
        try { merged = typeof existing.data === 'string' ? JSON.parse(existing.data) : (existing.data || {}); } catch { merged = {}; }
      }
      merged[BADGES_STORE_KEY] = badgeData;
      await upsertRow('exp_data', { id: 'global', data: JSON.stringify(merged) });
      return { success: true };
    } catch (e) {
      console.error('上传徽章数据失败:', e.message);
      return { success: false, error: e.message };
    }
  });
}

// 上传精灵归属数据到云端
async function uploadOwnership(ownershipData) {
  try {
    await upsertRow('pokemon_ownership', { id: 'global', data: JSON.stringify(ownershipData) });
    return { success: true };
  } catch (e) {
    console.error('上传精灵归属数据失败:', e.message);
    return { success: false, error: e.message };
  }
}

// 从云端拉取精灵归属数据
async function downloadOwnership() {
  try {
    const data = await selectById('pokemon_ownership', 'data', 'global');
    if (!data) return { success: false, error: '云端无归属数据' };
    const ownershipData = typeof data.data === 'string' ? JSON.parse(data.data) : data.data;
    return { success: true, ownershipData };
  } catch (e) {
    if (e.status === 404 || e.message.includes('PGRST116')) {
      return { success: false, error: '云端无归属数据' };
    }
    console.error('拉取精灵归属数据失败:', e.message);
    return { success: false, error: e.message };
  }
}

// === 抽奖历史存储 ===
// 云端没有 lottery_history 表（PGRST205），因此把抽奖历史存入 pokemon_evo_data 表的
// __lottery_history__ 键，与进化数据共用同一行记录
// 注意：uploadLotteryHistory 和 uploadEvoData 都写 pokemon_evo_data 同一行，
// 必须串行化，否则并发写入会互相覆盖
const LOTTERY_HISTORY_STORE_KEY = '__lottery_history__';
let _evoDataLock = Promise.resolve();
function withEvoDataLock(fn) {
  const run = _evoDataLock.then(fn, fn);
  _evoDataLock = run.then(() => {}, () => {});
  return run;
}

// 上传抽奖历史记录到云端（合并模式：本地+云端取并集，按时间戳去重）
async function uploadLotteryHistory(historyData) {
  return withEvoDataLock(async () => {
    try {
      // 读取云端现有进化数据，保留 done/declined + 合并抽奖历史
      let cloudData = {};
      try {
        const existing = await selectById('pokemon_evo_data', 'data', 'global');
        if (existing) {
          cloudData = typeof existing.data === 'string' ? JSON.parse(existing.data) : (existing.data || {});
        }
      } catch {}
      // 合并抽奖历史：按 time+pokemonId 去重，取并集后按时间倒序，最多100条
      const cloudHistory = cloudData[LOTTERY_HISTORY_STORE_KEY] || [];
      const all = [...cloudHistory, ...historyData];
      const seen = new Set();
      const merged = all
        .filter(r => { const k = `${r.time}-${r.pokemonId}`; if (seen.has(k)) return false; seen.add(k); return true; })
        .sort((a, b) => b.time - a.time)
        .slice(0, 100);
      cloudData[LOTTERY_HISTORY_STORE_KEY] = merged;
      await upsertRow('pokemon_evo_data', { id: 'global', data: JSON.stringify(cloudData) });
      return { success: true };
    } catch (e) {
      console.error('上传抽奖历史失败:', e.message);
      return { success: false, error: e.message };
    }
  });
}

// 从云端拉取抽奖历史记录
async function downloadLotteryHistory() {
  try {
    const data = await selectById('pokemon_evo_data', 'data', 'global');
    if (!data) return { success: false, error: '云端无抽奖历史' };
    const parsed = typeof data.data === 'string' ? JSON.parse(data.data) : (data.data || {});
    const historyData = parsed[LOTTERY_HISTORY_STORE_KEY] || [];
    return { success: true, historyData };
  } catch (e) {
    if (e.status === 404 || e.message.includes('PGRST116')) {
      return { success: false, error: '云端无抽奖历史' };
    }
    console.error('拉取抽奖历史失败:', e.message);
    return { success: false, error: e.message };
  }
}

// === 道具背包存储（增量事件日志，解决"消耗被 Math.max 还原"的漏洞） ===
// 云端 data 结构（兼容旧版纯玩家快照）：
//   { "1": {...}, "2": {...}, "__base__": {...}, "__deltas__": [{id,p,i,d,t}] }
// 首次增量写入时把当前玩家快照固定为 __base__，之后所有获得(+N)/消耗(-N)都记为增量事件，
// 最终数量 = __base__ + 全部 __deltas__ 累加。这样消耗不会被旧的大值覆盖，
// 且跨设备增减、离线补传都能正确收敛。
const ITEMS_BASE_KEY = '__base__';
const ITEMS_DELTAS_KEY = '__deltas__';

// pokemon_items 同一行的读-改-写串行锁，防止并发上传互相覆盖
let _itemsLock = Promise.resolve();
function withItemsLock(fn) {
  const run = _itemsLock.then(fn, fn);
  _itemsLock = run.then(() => {}, () => {});
  return run;
}

function parseItemsRaw(raw) {
  if (!raw) return {};
  try { return typeof raw === 'string' ? (JSON.parse(raw) || {}) : (raw || {}); }
  catch { return {}; }
}

// 提取纯玩家道具快照（剔除增量元数据）
function getItemsSnapshot(data) {
  const out = {};
  for (const k of Object.keys(data || {})) {
    if (k === ITEMS_BASE_KEY || k === ITEMS_DELTAS_KEY) continue;
    const v = data[k];
    if (v && typeof v === 'object' && !Array.isArray(v)) out[k] = { ...v };
  }
  return out;
}

function applyItemDeltaToSnapshot(snapshot, delta) {
  const pn = String(delta.p);
  if (!snapshot[pn]) snapshot[pn] = {};
  const next = (parseInt(snapshot[pn][delta.i], 10) || 0) + (parseInt(delta.d, 10) || 0);
  if (next <= 0) delete snapshot[pn][delta.i];
  else snapshot[pn][delta.i] = next;
}

// 由基线 + 增量日志重放出权威道具快照
function replayItems(data) {
  const baseData = data[ITEMS_BASE_KEY] || getItemsSnapshot(data);
  const snapshot = getItemsSnapshot(baseData);
  const deltas = Array.isArray(data[ITEMS_DELTAS_KEY]) ? data[ITEMS_DELTAS_KEY] : [];
  for (const e of deltas) applyItemDeltaToSnapshot(snapshot, e);
  return snapshot;
}

// 上传一条道具增减增量（delta 为 +N 获得 / -N 消耗）
async function uploadItemDelta(delta) {
  return withItemsLock(async () => {
    try {
      const existing = await selectById('pokemon_items', 'data', 'global');
      const data = parseItemsRaw(existing && existing.data);
      // 首次使用增量机制：把当前云端玩家快照固定为基线
      if (!data[ITEMS_BASE_KEY]) data[ITEMS_BASE_KEY] = getItemsSnapshot(data);
      const deltas = Array.isArray(data[ITEMS_DELTAS_KEY]) ? data[ITEMS_DELTAS_KEY] : [];
      // 幂等：同一事件 id 只应用一次
      if (!deltas.some(e => e.id === delta.id)) deltas.push(delta);
      // 日志过长时把最早事件折叠进基线，避免无限增长
      if (deltas.length > 1000) {
        const dropped = deltas.splice(0, deltas.length - 1000);
        const folded = getItemsSnapshot(data[ITEMS_BASE_KEY]);
        for (const e of dropped) applyItemDeltaToSnapshot(folded, e);
        data[ITEMS_BASE_KEY] = folded;
      }
      data[ITEMS_DELTAS_KEY] = deltas;
      const snapshot = replayItems(data);
      await upsertRow('pokemon_items', {
        id: 'global',
        data: JSON.stringify({
          ...snapshot,
          [ITEMS_BASE_KEY]: data[ITEMS_BASE_KEY],
          [ITEMS_DELTAS_KEY]: deltas,
        })
      });
      return { success: true, itemsData: snapshot };
    } catch (e) {
      console.error('上传道具增量失败:', e.message);
      return { success: false, error: e.message };
    }
  });
}

// 兼容旧调用：整份道具快照覆盖云端（保留增量元数据，仅用于离线队列中的历史 items 任务）
async function uploadItems(itemsData) {
  return withItemsLock(async () => {
    try {
      const existing = await selectById('pokemon_items', 'data', 'global');
      const data = parseItemsRaw(existing && existing.data);
      const snapshot = getItemsSnapshot(itemsData);
      const payload = { ...snapshot };
      if (data[ITEMS_BASE_KEY]) payload[ITEMS_BASE_KEY] = data[ITEMS_BASE_KEY];
      if (data[ITEMS_DELTAS_KEY]) payload[ITEMS_DELTAS_KEY] = data[ITEMS_DELTAS_KEY];
      await upsertRow('pokemon_items', { id: 'global', data: JSON.stringify(payload) });
      return { success: true };
    } catch (e) {
      console.error('上传道具数据失败:', e.message);
      return { success: false, error: e.message };
    }
  });
}

// 从云端拉取道具背包数据（按基线+增量重放得到权威快照）
async function downloadItems() {
  try {
    const data = await selectById('pokemon_items', 'data', 'global');
    if (!data) return { success: false, error: '云端无道具数据' };
    const itemsData = replayItems(parseItemsRaw(data.data));
    return { success: true, itemsData };
  } catch (e) {
    if (e.status === 404 || e.message.includes('PGRST116')) {
      return { success: false, error: '云端无道具数据' };
    }
    console.error('拉取道具数据失败:', e.message);
    return { success: false, error: e.message };
  }
}

// 从云端重放权威道具快照并覆盖本地
async function syncItemsLocalFromCloud() {
  const result = await downloadItems();
  if (result.success && result.itemsData) {
    localStorage.setItem('pokemon_items', JSON.stringify(result.itemsData));
  }
  return result;
}

// 上传进化数据到云端（合并模式：done/declined 本地优先，保留抽奖历史）
// 必须与 uploadLotteryHistory 共用 withEvoDataLock 串行锁（都写 pokemon_evo_data 同一行）
async function uploadEvoData(evoData) {
  return withEvoDataLock(async () => {
    try {
      let cloudData = {};
      try {
        const existing = await selectById('pokemon_evo_data', 'data', 'global');
        if (existing) {
          cloudData = typeof existing.data === 'string' ? JSON.parse(existing.data) : (existing.data || {});
        }
      } catch {}
      // 合并：done/declined 以本地为准（本地优先避免重复进化），保留云端抽奖历史
      const merged = { ...cloudData };
      if (evoData.done) merged.done = { ...(merged.done || {}), ...evoData.done };
      if (evoData.declined) merged.declined = { ...(merged.declined || {}), ...evoData.declined };
      await upsertRow('pokemon_evo_data', { id: 'global', data: JSON.stringify(merged) });
      return { success: true };
    } catch (e) {
      console.error('上传进化数据失败:', e.message);
      return { success: false, error: e.message };
    }
  });
}

// 从云端拉取进化数据
async function downloadEvoData() {
  try {
    const data = await selectById('pokemon_evo_data', 'data', 'global');
    if (!data) return { success: false, error: '云端无进化数据' };
    const evoData = typeof data.data === 'string' ? JSON.parse(data.data) : data.data;
    return { success: true, evoData };
  } catch (e) {
    if (e.status === 404 || e.message.includes('PGRST116')) {
      return { success: false, error: '云端无进化数据' };
    }
    console.error('拉取进化数据失败:', e.message);
    return { success: false, error: e.message };
  }
}

// === 挑战进度存储 ===
// 云端没有 challenge_progress 表（PGRST205），因此把挑战进度存入 win_counts 表的
// __challenge__ 键，与胜场+保底数据共用同一行记录
const CHALLENGE_STORE_KEY = '__challenge__';

// 上传挑战进度到云端（合并模式：elite4Defeated 取并集，rivalDefeated 取或）
async function uploadChallengeProgress(progressData) {
  return withWinCountsLock(async () => {
    try {
      let cloudData = {};
      try {
        const existing = await selectById('win_counts', 'counts', 'global');
        if (existing) {
          cloudData = typeof existing.counts === 'string' ? JSON.parse(existing.counts) : (existing.counts || {});
        }
      } catch {}
      const cloudChallenge = cloudData[CHALLENGE_STORE_KEY] || {};
      const merged = {};
      const allPlayers = new Set([...Object.keys(progressData), ...Object.keys(cloudChallenge)]);
      allPlayers.forEach(pn => {
        const local = progressData[pn] || { elite4Defeated: [], rivalDefeated: false };
        const cloud = cloudChallenge[pn] || { elite4Defeated: [], rivalDefeated: false };
        merged[pn] = {
          elite4Defeated: [...new Set([...(cloud.elite4Defeated || []), ...(local.elite4Defeated || [])])],
          rivalDefeated: !!(cloud.rivalDefeated || local.rivalDefeated),
        };
      });
      cloudData[CHALLENGE_STORE_KEY] = merged;
      await upsertRow('win_counts', { id: 'global', counts: JSON.stringify(cloudData) });
      return { success: true };
    } catch (e) {
      console.error('上传挑战进度失败:', e.message);
      return { success: false, error: e.message };
    }
  });
}

// 从云端拉取挑战进度
async function downloadChallengeProgress() {
  try {
    const data = await selectById('win_counts', 'counts', 'global');
    if (!data) return { success: false, error: '云端无挑战进度' };
    const parsed = typeof data.counts === 'string' ? JSON.parse(data.counts) : (data.counts || {});
    const progressData = parsed[CHALLENGE_STORE_KEY] || {};
    return { success: true, progressData };
  } catch (e) {
    if (e.status === 404 || e.message.includes('PGRST116')) {
      return { success: false, error: '云端无挑战进度' };
    }
    console.error('拉取挑战进度失败:', e.message);
    return { success: false, error: e.message };
  }
}

// === 离线上传队列：上传失败时暂存，联网后自动补传 ===
const OFFLINE_QUEUE_KEY = 'offline_sync_queue';

function getOfflineQueue() {
  try { return JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]'); }
  catch { return []; }
}

function setOfflineQueue(queue) {
  localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
}

async function uploadWithRetry(type, data) {
  let result;
  switch (type) {
    case 'preset':
      result = await uploadPreset(data.player, data.slot, data.ids);
      break;
    case 'winCounts':
      result = await uploadWinCounts(data.counts, data.pityReset);
      break;
    case 'expData':
      result = await uploadExpData(data.expData);
      break;
    case 'badges':
      result = await uploadBadges(data.badgeData);
      break;
    case 'ownership':
      result = await uploadOwnership(data.ownershipData);
      break;
    case 'lotteryHistory':
      result = await uploadLotteryHistory(data.historyData);
      break;
    case 'items':
      result = await uploadItems(data.itemsData);
      break;
    case 'itemDelta':
      result = await uploadItemDelta(data.delta);
      break;
    case 'evoData':
      result = await uploadEvoData(data.evoData);
      break;
    case 'challengeProgress':
      result = await uploadChallengeProgress(data.progressData);
      break;
    default:
      return { success: false, error: 'unknown type' };
  }
  if (!result.success) {
    const queue = getOfflineQueue();
    const filtered = queue.filter(item =>
      item.type !== type ||
      (type === 'preset' && (item.data.player !== data.player || item.data.slot !== data.slot)) ||
      (type === 'itemDelta' && item.data && item.data.delta && item.data.delta.id !== data.delta.id)
    );
    filtered.push({ type, data, timestamp: Date.now() });
    setOfflineQueue(filtered);
    console.warn(`[SYNC] ${type} 上传失败，已加入离线队列（共${filtered.length}条待同步）`);
  }
  return result;
}

let _flushing = false;
async function flushOfflineQueue() {
  if (_flushing) return;
  if (!navigator.onLine) return;
  const queue = getOfflineQueue();
  if (queue.length === 0) return;

  _flushing = true;
  console.log(`[SYNC] 开始补传离线队列（${queue.length}条）`);
  const remaining = [];
  let itemDeltaSynced = false;

  for (const item of queue) {
    const result = await uploadWithRetry(item.type, item.data);
    if (!result.success) {
      remaining.push(item);
    } else {
      console.log(`[SYNC] 补传成功: ${item.type}`);
      if (item.type === 'itemDelta') itemDeltaSynced = true;
    }
  }

  setOfflineQueue(remaining);
  if (remaining.length === 0) {
    console.log('[SYNC] 离线队列全部补传完成');
  } else {
    console.warn(`[SYNC] ${remaining.length}条仍待补传`);
  }
  // 道具增量补传成功后，用云端重放结果校正本地，避免离线期间的多设备差异
  if (itemDeltaSynced) {
    try { await syncItemsLocalFromCloud(); } catch (e) { console.warn('[SYNC] 补传后校正道具本地数据失败:', e); }
  }
  _flushing = false;
}

window.addEventListener('online', () => {
  console.log('[SYNC] 网络已恢复，开始补传离线队列');
  flushOfflineQueue();
});

setTimeout(() => flushOfflineQueue(), 3000);

// 导出全局
window.TeamSync = {
  init: () => Promise.resolve(true),
  upload: (player, slot, ids) => uploadWithRetry('preset', { player, slot, ids }),
  download: downloadPreset,
  uploadWinCounts: (counts) => uploadWithRetry('winCounts', { counts }),
  downloadWinCounts,
  // 保底次数专用接口：存入 win_counts 表的 __pity__ 键
  // isReset=true 时强制覆盖为0（中奖重置），否则取 Math.max（保留真实累计次数）
  uploadPityCount: (pityCount, isReset) => uploadWithRetry('winCounts', { counts: { [PITY_STORE_KEY]: String(pityCount) }, pityReset: !!isReset }),
  downloadPityCount: async () => {
    try {
      const result = await downloadWinCounts();
      if (result.success && result.counts) {
        const pity = parseInt(result.counts[PITY_STORE_KEY] || '0', 10);
        return { success: true, pityCount: pity };
      }
      return result;
    } catch (e) {
      return { success: false, error: e.message };
    }
  },
  uploadExpData: (expData) => uploadWithRetry('expData', { expData }),
  downloadExpData,
  uploadBadges: (badgeData) => uploadWithRetry('badges', { badgeData }),
  downloadBadges,
  uploadOwnership: (ownershipData) => uploadWithRetry('ownership', { ownershipData }),
  downloadOwnership,
  uploadLotteryHistory: (historyData) => uploadWithRetry('lotteryHistory', { historyData }),
  downloadLotteryHistory,
  uploadItems: (itemsData) => uploadWithRetry('items', { itemsData }),
  uploadItemDelta: (delta) => uploadWithRetry('itemDelta', { delta }),
  downloadItems,
  syncItemsLocalFromCloud,
  uploadEvoData: (evoData) => uploadWithRetry('evoData', { evoData }),
  downloadEvoData,
  uploadChallengeProgress: (progressData) => uploadWithRetry('challengeProgress', { progressData }),
  downloadChallengeProgress,
  flushOfflineQueue,
  getOfflineQueue,
};
