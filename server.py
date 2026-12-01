import http.server
import socketserver
import os
import sys

os.chdir(os.path.dirname(os.path.abspath(__file__)))
handler = http.server.SimpleHTTPRequestHandler

class ReuseTCPServer(socketserver.TCPServer):
    allow_reuse_address = True

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
httpd = ReuseTCPServer(('0.0.0.0', PORT), handler)
print(f'Server running on http://0.0.0.0:{PORT}')
print(f'Local access:   http://localhost:{PORT}')
import socket
hostname = socket.gethostname()
try:
    local_ip = socket.gethostbyname(hostname)
    print(f'Network access: http://{local_ip}:{PORT}')
except:
    pass
print('Press Ctrl+C to stop')
httpd.serve_forever()
