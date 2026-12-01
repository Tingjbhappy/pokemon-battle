"""
serveo.net 内网穿透脚本
将本地8080端口通过 serveo.net 暴露到公网，无需安装任何客户端
"""
import subprocess
import sys
import os
import time

curl = r"C:\Users\lixinyan\.workbuddy\vendor\PortableGit\mingw64\bin\curl.exe"
port = sys.argv[1] if len(sys.argv) > 1 else "8080"

print(f"正在通过 serveo.net 暴露本地端口 {port} 到公网...")
print(f"如果长时间无输出，请按 Ctrl+C 后重试\n")

cmd = [
    curl, "-s", "-N",
    "-H", "Host: serveo.net",
    "https://serveo.net",
    "-F", f"port={port}"
]

try:
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    while True:
        line = proc.stdout.readline()
        if not line:
            break
        line = line.strip()
        if line:
            print(f"\n{'='*50}")
            print(f"  公网访问地址: {line}")
            print(f"{'='*50}\n")
            print("任何人通过此地址都能访问你的游戏。")
            print("按 Ctrl+C 停止分享。\n")
        # 持续等待
    err = proc.stderr.read()
    if err:
        print(f"错误: {err}")
except KeyboardInterrupt:
    print("\n已停止分享。")
    proc.kill()
except Exception as e:
    print(f"出错: {e}")
    print("\nserveo.net 可能暂时不可用，请尝试其他方案：")
    print("  1. 使用 ngrok (需下载安装)")
    print("  2. 使用 Cloudflare Tunnel (需下载 cloudflared)")
