// === 队伍云端同步模块 (Supabase) ===
// 存/取预设时直接同步到云端，无需队伍码

const SUPABASE_URL = 'https://kdyqrussqwcexcdxfcxd.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtkeXFydXNzcXdjZXhjZHhmY3hkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxOTc2MzMsImV4cCI6MjExMTc3MzYzM30.pr003vyzdoncPC36x1kfrPLxxLA3vWsUrbcx3OhgxCQ';

let supabaseClient = null;

// 动态加载 Supabase JS SDK
function loadSupabaseSDK() {
  return new Promise((resolve, reject) => {
    if (window.supabase) { resolve(window.supabase); return; }
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
    script.onload = () => resolve(window.supabase);
    script.onerror = () => reject(new Error('加载Supabase SDK失败'));
    document.head.appendChild(script);
  });
}

// 初始化
async function initSupabase() {
  if (supabaseClient) return supabaseClient;
  try {
    const sdk = await loadSupabaseSDK();
    supabaseClient = sdk.createClient(SUPABASE_URL, SUPABASE_KEY);
    console.log('Supabase 初始化成功');
    return supabaseClient;
  } catch(e) {
    console.error('Supabase 初始化失败:', e.message);
    return null;
  }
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

// 导出全局
window.TeamSync = {
  init: initSupabase,
  upload: uploadPreset,
  download: downloadPreset,
  uploadWinCounts,
  downloadWinCounts,
  uploadExpData,
  downloadExpData,
  uploadBadges,
  downloadBadges,
  uploadOwnership,
  downloadOwnership,
};
