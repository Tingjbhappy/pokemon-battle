// 通过GitHub API开启Pages
const https = require('https');
const fs = require('fs');
const { execSync } = require('child_process');

// 从git credential获取token
let token = '';
try {
  const input = 'protocol=https\nhost=github.com\n';
  const result = execSync('git credential fill', {input: input, encoding: 'utf8', timeout: 5000});
  const match = result.match(/password=(.+)/);
  if (match) token = match[1].trim();
} catch(e) {
  console.log('credential fill failed:', e.message);
}

if (!token) {
  console.log('ERROR: No GitHub token found');
  console.log('Please set up git credential store first');
  process.exit(1);
}

function apiCall(method, path, body) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : '';
    const req = https.request({
      hostname: 'api.github.com',
      path: path,
      method: method,
      headers: {
        'Authorization': 'token ' + token,
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
        'User-Agent': 'pokemon-battle-setup'
      }
    }, (res) => {
      let body = '';
      res.on('data', c => body += c);
      res.on('end', () => {
        try { resolve({status: res.statusCode, data: JSON.parse(body)}); }
        catch(e) { resolve({status: res.statusCode, data: body}); }
      });
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

(async () => {
  const owner = 'Tingjbhappy';
  const repo = 'pokemon-battle';
  
  // 1. 检查Pages是否已开启
  console.log('Checking existing Pages...');
  const check = await apiCall('GET', `/repos/${owner}/${repo}/pages`);
  
  if (check.status === 200) {
    console.log('Pages already enabled!');
    console.log('URL:', check.data.html_url);
    return;
  }
  
  // 2. 开启Pages
  console.log('Enabling GitHub Pages...');
  const enable = await apiCall('POST', `/repos/${owner}/${repo}/pages`, {
    source: {
      branch: 'main',
      path: '/'
    }
  });
  
  if (enable.status === 201) {
    console.log('SUCCESS! Pages enabled.');
    console.log('URL:', enable.data.html_url);
    console.log('Status:', enable.data.status);
  } else {
    console.log('Enable result:', enable.status, JSON.stringify(enable.data));
  }
  
  // 3. 查看构建状态
  setTimeout(async () => {
    const status = await apiCall('GET', `/repos/${owner}/${repo}/pages`);
    if (status.status === 200) {
      console.log('\nPages status:', status.data.status);
      console.log('URL:', status.data.html_url);
    }
  }, 5000);
})();
