"""
局域网远程对战方案 - 无需公网IP，无需安装额外软件
通过 Python Socket 直连模式工作

使用方法：
  方案A - 主机模式（你的电脑做服务器，对方直连你的公网IP）
    python remote_play.py host

  方案B - 手动输入公网IP
    python remote_play.py host --ip YOUR_PUBLIC_IP

对方在任何设备浏览器打开 http://你的公网IP:8080 即可访问

如果你的网络支持端口转发（路由器设置），这是最简单的方式。
"""
import sys
import os
import socket
import subprocess

def get_public_ip():
    """获取公网IP"""
    try:
        import urllib.request
        import ssl
        ctx = ssl.create_default_context()
        ctx.check_hostname = False
        ctx.verify_mode = ssl.CERT_NONE
        req = urllib.request.Request('https://api.ipify.org', headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, context=ctx, timeout=10) as r:
            return r.read().decode()
    except:
        try:
            req = urllib.request.Request('http://ip-api.com/json', headers={'User-Agent': 'Mozilla/5.0'})
            import json
            with urllib.request.urlopen(req, timeout=10) as r:
                data = json.loads(r.read())
                return data.get('query', '')
        except:
            return None

def get_local_ip():
    """获取局域网IP"""
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(('8.8.8.8', 80))
        ip = s.getsockname()[0]
    except:
        ip = '127.0.0.1'
    finally:
        s.close()
    return ip

def main():
    port = 8080
    mode = sys.argv[1] if len(sys.argv) > 1 else 'host'
    
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    local_ip = get_local_ip()
    public_ip = get_public_ip()
    
    print("=" * 55)
    print("  宝可梦对战 - 远程访问方案")
    print("=" * 55)
    print(f"\n  局域网IP:  http://{local_ip}:{port}")
    if public_ip and public_ip != local_ip:
        print(f"  公网IP:    {public_ip}")
    print()
    
    # 启动服务器
    import http.server
    import socketserver
    
    handler = http.server.SimpleHTTPRequestHandler
    
    class ReuseTCPServer(socketserver.TCPServer):
        allow_reuse_address = True
    
    # 绑定到所有网卡
    httpd = ReuseTCPServer(('0.0.0.0', port), handler)
    
    if public_ip and public_ip != local_ip:
        print(f"  对方在浏览器打开: http://{public_ip}:{port}")
        print(f"  (需要在路由器上将端口 {port} 转发到 {local_ip})")
    else:
        print(f"  局域网内设备打开: http://{local_ip}:{port}")
    
    print(f"\n  如果公网无法访问，请选择以下方案之一：")
    print(f"  ┌─────────────────────────────────────────────────┐")
    print(f"  │ 方案1: 路由器端口转发(推荐)                      │")
    print(f"  │   登录路由器管理页面 → 端口转发/虚拟服务器       │")
    print(f"  │   外部端口: {port} → 内部IP: {local_ip}        │")
    print(f"  │   内部端口: {port} → 协议: TCP                  │")
    print(f"  ├─────────────────────────────────────────────────┤")
    print(f"  │ 方案2: 手机热点(最简单)                          │")
    print(f"  │   手机开热点 → 电脑和iPad都连热点                │")
    print(f"  │   用局域网IP访问即可                             │")
    print(f"  ├─────────────────────────────────────────────────┤")
    print(f"  │ 方案3: VPN组网                                   │")
    print(f"  │   双方都装 ZeroTier / Tailscale                  │")
    print(f"  │   加入同一网络 → 用虚拟IP访问                    │")
    print(f"  └─────────────────────────────────────────────────┘")
    print(f"\n  按 Ctrl+C 停止服务器\n")
    
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n服务器已停止。")
        httpd.shutdown()

if __name__ == '__main__':
    main()
