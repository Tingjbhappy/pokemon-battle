// === 队伍云端同步模块 (Supabase) ===
// 存/取预设时直接同步到云端，无需队伍码

const SUPABASE_URL = 'https://kdyqrussqwcexcdxfcxd.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtkeXFydXNzcXdjZXhjZHhmY3hkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxOTc2MzMsImV4cCI6MjExMTc3MzYzM30.pr003vyzdoncPC36x1kfrPLxxLA3vWsUrbcx3OhgxCQ';

let supabaseClient = null;
let supabaseInitPromise = null;

// 动态加载 Supabase JS SDK（多镜像容错 + 重试）
const SUPABASE_CDNS = [
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',
  'https://unpkg.com/@supabase/supabase-js@2',
  'https://cdnjs.cloudflare.com/ajax/libs/supabase-js/2/umd/supabase.js',
];

function loadScript(src, timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    let done = false;
    const timer = setTimeout(() => {
      if (done) return;
      done = true;
      script.onload = null;
      script.onerror = null;
      if (script.parentNode) script.parentNode.removeChild(script);
      reject(new Error('脚本加载超时: ' + src));
    }, timeoutMs);
    script.onload = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve(true);
    };
    script.onerror = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      reject(new Error('脚本加载失败: ' + src));
    };
    document.head.appendChild(script);
  });
}

async function loadSupabaseSDK() {
  if (window.supabase) return window.supabase;
  // 并发加载所有 CDN，谁先成功用谁
  const promises = SUPABASE_CDNS.map(cdn => loadScript(cdn).then(() => {
    if (window.supabase) {
      console.log('[SYNC] Supabase SDK 加载成功:', cdn);
      return window.supabase;
    }
    throw new Error('SDK 未挂载 window.supabase');
  }));
  try {
    // Promise.any: 任一成功即返回
    return await Promise.any(promises);
  } catch (e) {
    // 全部失败
    const errors = promises.map(p => p.catch(e => e.message));
    throw new Error('所有 CDN 加载Supabase SDK失败');
  }
}

// 初始化（并发调用共享同一个 Promise，避免重复加载）
async function initSupabase() {
  if (supabaseClient) return supabaseClient;
  if (supabaseInitPromise) return supabaseInitPromise;

  supabaseInitPromise = (async () => {
    try {
      const sdk = await loadSupabaseSDK();
      supabaseClient = sdk.createClient(SUPABASE_URL, SUPABASE_KEY);
      console.log('[SYNC] Supabase 初始化成功');
      return supabaseClient;
    } catch(e) {
      console.error('[SYNC] Supabase 初始化失败:', e.message);
      supabaseInitPromise = null; // 允许下次重试
      return null;
    }
  })();

  return supabaseInitPromise;
}

// 生成云端key: preset_p1_s0
function getCloudKey(player, slot) {
  return `preset_p${player}_s${slot}`;
}

// 上传队伍到云端（存预设时调用）
// player: 1或2, slot: 0/1/2, ids: 宝可梦ID列表
async function uploadPreset(player, slot, ids) {
  const client = await initSupabase();
  if (!client) return { success: false, error: '数据库未连接' };

  const key = getCloudKey(player, slot);
  const payload = {
    id: key,
    player1: JSON.stringify(ids),
    player2: JSON.stringify([]),
  };

  try {
    // 先尝试upsert（插入或更新）
    const { error } = await client.from('teams')
      .upsert(payload, { onConflict: 'id' });
    if (error) throw error;
    return { success: true };
  } catch(e) {
    console.error('上传队伍失败:', e.message);
    return { success: false, error: e.message };
  }
}

// 从云端拉取队伍（取预设时调用）
async function downloadPreset(player, slot) {
  const client = await initSupabase();
  if (!client) return { success: false, error: '数据库未连接' };

  const key = getCloudKey(player, slot);

  try {
    const { data, error } = await client.from('teams')
      .select('player1')
      .eq('id', key)
      .single();

    if (error) {
      // 没找到记录
      if (error.code === 'PGRST116') {
        return { success: false, error: '云端无此预设' };
      }
      throw error;
    }
    if (!data) return { success: false, error: '云端无此预设' };

    const ids = JSON.parse(data.player1);
    if (!Array.isArray(ids) || ids.length === 0) {
      return { success: false, error: '云端预设为空' };
    }
    return { success: true, ids: ids };
  } catch(e) {
    console.error('拉取队伍失败:', e.message);
    return { success: false, error: e.message };
  }
}

// 上传胜场数据到云端
async function uploadWinCounts(wins) {
  const client = await initSupabase();
  if (!client) return { success: false, error: '数据库未连接' };

  try {
    const { error } = await client.from('win_counts')
      .upsert({ id: 'global', counts: JSON.stringify(wins) }, { onConflict: 'id' });
    if (error) throw error;
    return { success: true };
  } catch(e) {
    console.error('上传胜场失败:', e.message);
    return { success: false, error: e.message };
  }
}

// 从云端拉取胜场数据
async function downloadWinCounts() {
  const client = await initSupabase();
  if (!client) return { success: false, error: '数据库未连接' };

  try {
    const { data, error } = await client.from('win_counts')
      .select('counts')
      .eq('id', 'global')
      .single();

    if (error) {
      if (error.code === 'PGRST116') return { success: false, error: '云端无胜场数据' };
      throw error;
    }
    if (!data) return { success: false, error: '云端无胜场数据' };
    return { success: true, counts: JSON.parse(data.counts) };
  } catch(e) {
    console.error('拉取胜场失败:', e.message);
    return { success: false, error: e.message };
  }
}

// 上传经验数据到云端
async function uploadExpData(expData) {
  const client = await initSupabase();
  if (!client) return { success: false, error: '数据库未连接' };

  try {
    const { error } = await client.from('exp_data')
      .upsert({ id: 'global', data: JSON.stringify(expData) }, { onConflict: 'id' });
    if (error) throw error;
    return { success: true };
  } catch(e) {
    console.error('上传经验数据失败:', e.message);
    return { success: false, error: e.message };
  }
}

// 从云端拉取经验数据
async function downloadExpData() {
  const client = await initSupabase();
  if (!client) return { success: false, error: '数据库未连接' };

  try {
    const { data, error } = await client.from('exp_data')
      .select('data')
      .eq('id', 'global')
      .single();

    if (error) {
      if (error.code === 'PGRST116') return { success: false, error: '云端无经验数据' };
      throw error;
    }
    if (!data) return { success: false, error: '云端无经验数据' };
    return { success: true, expData: JSON.parse(data.data) };
  } catch(e) {
    console.error('拉取经验数据失败:', e.message);
    return { success: false, error: e.message };
  }
}

// 上传徽章数据到云端
async function uploadBadges(badgeData) {
  const client = await initSupabase();
  if (!client) return { success: false, error: '数据库未连接' };

  try {
    const { error } = await client.from('badge_data')
      .upsert({ id: 'global', data: JSON.stringify(badgeData) }, { onConflict: 'id' });
    if (error) throw error;
    return { success: true };
  } catch(e) {
    console.error('上传徽章数据失败:', e.message);
    return { success: false, error: e.message };
  }
}

// 从云端拉取徽章数据
async function downloadBadges() {
  const client = await initSupabase();
  if (!client) return { success: false, error: '数据库未连接' };

  try {
    const { data, error } = await client.from('badge_data')
      .select('data')
      .eq('id', 'global')
      .single();

    if (error) {
      if (error.code === 'PGRST116') return { success: false, error: '云端无徽章数据' };
      throw error;
    }
    if (!data) return { success: false, error: '云端无徽章数据' };
    return { success: true, badgeData: JSON.parse(data.data) };
  } catch(e) {
    console.error('拉取徽章数据失败:', e.message);
    return { success: false, error: e.message };
  }
}

// 上传精灵归属数据到云端
async function uploadOwnership(ownershipData) {
  const client = await initSupabase();
  if (!client) return { success: false, error: '数据库未连接' };

  try {
    const { error } = await client.from('pokemon_ownership')
      .upsert({ id: 'global', data: JSON.stringify(ownershipData) }, { onConflict: 'id' });
    if (error) throw error;
    return { success: true };
  } catch(e) {
    console.error('上传精灵归属数据失败:', e.message);
    return { success: false, error: e.message };
  }
}

// 从云端拉取精灵归属数据
async function downloadOwnership() {
  const client = await initSupabase();
  if (!client) return { success: false, error: '数据库未连接' };

  try {
    const { data, error } = await client.from('pokemon_ownership')
      .select('data')
      .eq('id', 'global')
      .single();

    if (error) {
      if (error.code === 'PGRST116') return { success: false, error: '云端无归属数据' };
      throw error;
    }
    if (!data) return { success: false, error: '云端无归属数据' };
    return { success: true, ownershipData: JSON.parse(data.data) };
  } catch(e) {
    console.error('拉取精灵归属数据失败:', e.message);
    return { success: false, error: e.message };
  }
}

// === 离线上传队列：上传失败时暂存，联网后自动补传 ===
const OFFLINE_QUEUE_KEY = 'offline_sync_queue';

// 取队列
function getOfflineQueue() {
  try { return JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]'); }
  catch { return []; }
}

// 存队列
function setOfflineQueue(queue) {
  localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
}

// 包装上传函数：失败时加入离线队列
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
    // 加入离线队列
    const queue = getOfflineQueue();
    // 同类型只保留最新一条（覆盖旧数据）
    const filtered = queue.filter(item => item.type !== type || (type === 'preset' && (item.data.player !== data.player || item.data.slot !== data.slot)));
    filtered.push({ type, data, timestamp: Date.now() });
    setOfflineQueue(filtered);
    console.warn(`[SYNC] ${type} 上传失败，已加入离线队列（共${filtered.length}条待同步）`);
  }
  return result;
}

// 检查网络并尝试补传离线队列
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
      remaining.push(item); // 仍然失败，保留在队列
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

// 监听网络恢复事件
window.addEventListener('online', () => {
  console.log('[SYNC] 网络已恢复，开始补传离线队列');
  flushOfflineQueue();
});

// 启动时检查一次
setTimeout(() => flushOfflineQueue(), 3000);

// 导出全局
window.TeamSync = {
  init: initSupabase,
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
