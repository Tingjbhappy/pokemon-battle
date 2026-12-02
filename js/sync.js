// === 队伍云端同步模块 (Supabase) ===
// 通过 Supabase 实现跨设备队伍共享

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
  if (SUPABASE_URL.includes('YOUR_PROJECT')) {
    console.warn('Supabase未配置，队伍同步功能不可用');
    return null;
  }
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

// 生成6位队伍码
function generateTeamCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

// 上传队伍到云端
// player: 标记是哪个玩家上传的(1或2), 对方位置传空数组
async function shareTeam(player1Ids, player2Ids, player) {
  const client = await initSupabase();
  if (!client) return { success: false, error: '数据库未连接' };

  const code = generateTeamCode();
  const payload = {
    id: code,
    player1: JSON.stringify(player1Ids || []),
    player2: JSON.stringify(player2Ids || []),
  };

  try {
    const { error } = await client.from('teams').insert(payload);
    if (error) throw error;
    return { success: true, code: code };
  } catch(e) {
    console.error('上传队伍失败:', e.message);
    return { success: false, error: e.message };
  }
}

// 从云端导入队伍
async function importTeam(code) {
  const client = await initSupabase();
  if (!client) return { success: false, error: '数据库未连接' };

  code = code.toUpperCase().trim();

  try {
    const { data, error } = await client.from('teams')
      .select('player1, player2')
      .eq('id', code)
      .single();

    if (error) throw error;
    if (!data) return { success: false, error: '队伍码不存在' };

    return {
      success: true,
      player1: JSON.parse(data.player1),
      player2: JSON.parse(data.player2),
    };
  } catch(e) {
    console.error('导入队伍失败:', e.message);
    return { success: false, error: e.message };
  }
}

// 导出全局
window.TeamSync = {
  init: initSupabase,
  share: shareTeam,
  import: importTeam,
};
