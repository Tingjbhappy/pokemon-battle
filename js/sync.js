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
async function upsertRow(table, payload) {
  return supabaseFetch('/' + table, {
    method: 'POST',
    headers: getHeaders('resolution=merge-duplicates, return=minimal'),
    body: JSON.stringify(payload)
  });
}

// 按 id 查询单行
async function selectById(table, columns, id) {
  return supabaseFetch(`/${table}?select=${encodeURIComponent(columns)}&id=eq.${encodeURIComponent(id)}`, {
    method: 'GET',
    headers: {
      ...getHeaders(),
      'Accept': 'application/vnd.pgrst.object+json'
    }
  });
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
    const ids = JSON.parse(data.player1);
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
async function uploadWinCounts(wins) {
  try {
    await upsertRow('win_counts', { id: 'global', counts: JSON.stringify(wins) });
    return { success: true };
  } catch (e) {
    console.error('上传胜场失败:', e.message);
    return { success: false, error: e.message };
  }
}

// 从云端拉取胜场数据
async function downloadWinCounts() {
  try {
    const data = await selectById('win_counts', 'counts', 'global');
    if (!data) return { success: false, error: '云端无胜场数据' };
    return { success: true, counts: JSON.parse(data.counts) };
  } catch (e) {
    if (e.status === 404 || e.message.includes('PGRST116')) {
      return { success: false, error: '云端无胜场数据' };
    }
    console.error('拉取胜场失败:', e.message);
    return { success: false, error: e.message };
  }
}

// 上传经验数据到云端
async function uploadExpData(expData) {
  try {
    await upsertRow('exp_data', { id: 'global', data: JSON.stringify(expData) });
    return { success: true };
  } catch (e) {
    console.error('上传经验数据失败:', e.message);
    return { success: false, error: e.message };
  }
}

// 从云端拉取经验数据
async function downloadExpData() {
  try {
    const data = await selectById('exp_data', 'data', 'global');
    if (!data) return { success: false, error: '云端无经验数据' };
    return { success: true, expData: JSON.parse(data.data) };
  } catch (e) {
    if (e.status === 404 || e.message.includes('PGRST116')) {
      return { success: false, error: '云端无经验数据' };
    }
    console.error('拉取经验数据失败:', e.message);
    return { success: false, error: e.message };
  }
}

// 上传徽章数据到云端
async function uploadBadges(badgeData) {
  try {
    await upsertRow('badge_data', { id: 'global', data: JSON.stringify(badgeData) });
    return { success: true };
  } catch (e) {
    console.error('上传徽章数据失败:', e.message);
    return { success: false, error: e.message };
  }
}

// 从云端拉取徽章数据
async function downloadBadges() {
  try {
    const data = await selectById('badge_data', 'data', 'global');
    if (!data) return { success: false, error: '云端无徽章数据' };
    return { success: true, badgeData: JSON.parse(data.data) };
  } catch (e) {
    if (e.status === 404 || e.message.includes('PGRST116')) {
      return { success: false, error: '云端无徽章数据' };
    }
    console.error('拉取徽章数据失败:', e.message);
    return { success: false, error: e.message };
  }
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
    return { success: true, ownershipData: JSON.parse(data.data) };
  } catch (e) {
    if (e.status === 404 || e.message.includes('PGRST116')) {
      return { success: false, error: '云端无归属数据' };
    }
    console.error('拉取精灵归属数据失败:', e.message);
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
      result = await uploadWinCounts(data.counts);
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
    default:
      return { success: false, error: 'unknown type' };
  }
  if (!result.success) {
    const queue = getOfflineQueue();
    const filtered = queue.filter(item => item.type !== type || (type === 'preset' && (item.data.player !== data.player || item.data.slot !== data.slot)));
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

  for (const item of queue) {
    const result = await uploadWithRetry(item.type, item.data);
    if (!result.success) {
      remaining.push(item);
    } else {
      console.log(`[SYNC] 补传成功: ${item.type}`);
    }
  }

  setOfflineQueue(remaining);
  if (remaining.length === 0) {
    console.log('[SYNC] 离线队列全部补传完成');
  } else {
    console.warn(`[SYNC] ${remaining.length}条仍待补传`);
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
  uploadExpData: (expData) => uploadWithRetry('expData', { expData }),
  downloadExpData,
  uploadBadges: (badgeData) => uploadWithRetry('badges', { badgeData }),
  downloadBadges,
  uploadOwnership: (ownershipData) => uploadWithRetry('ownership', { ownershipData }),
  downloadOwnership,
  flushOfflineQueue,
  getOfflineQueue,
};
