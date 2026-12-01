"""
使用 ngrok 将本地端口暴露到公网
运行后会输出一个 https://xxx.ngrok-free.app 的公网地址
任何人通过此地址都能访问你的游戏
"""
import sys
import time
import os

port = sys.argv[1] if len(sys.argv) > 1 else "8080"

try:
    from pyngrok import ngrok
except ImportError:
    print("正在安装 pyngrok ...")
    os.system(f'{sys.executable} -m pip install pyngrok --quiet')
    from pyngrok import ngrok

print(f"正在为本地端口 {port} 创建公网隧道...\n")

try:
    # 终止已有隧道
    for t in ngrok.get_tunnels():
        ngrok.disconnect(t.public_url)
except:
    pass

try:
    public_url = ngrok.connect(port, "http", bind_tls=True)
    print(f"{'='*55}")
    print(f"  公网访问地址: {public_url}")
    print(f"{'='*55}")
    print(f"\n任何人通过此地址都能访问你的游戏。")
    print(f"支持 HTTPS，手机/iPad/电脑均可访问。")
    print(f"\n按 Ctrl+C 停止分享。\n")
    while True:
        time.sleep(1)
except KeyboardInterrupt:
    print("\n正在关闭隧道...")
    ngrok.kill()
    print("已停止。")
except Exception as e:
    print(f"\n出错: {e}")
    print("\n如果你还没有 ngrok 账号，可能需要:")
    print("  1. 访问 https://dashboard.ngrok.com 注册")
    print("  2. 获取 authtoken")
    print(f"  3. 运行: ngrok config add-authtoken YOUR_TOKEN")
    print("\n或者使用免注册方案 Cloudflare Tunnel:")
    print("  下载 cloudflared: https://github.com/cloudflare/cloudflared/releases")
    print(f"  运行: cloudflared tunnel --url http://localhost:{port}")
    ngrok.kill()
