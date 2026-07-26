#!/usr/bin/env python3
"""https_server.py - HTTPS server with auto-generated self-signed cert"""
import http.server
import ssl
import os
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8444
DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # project root

os.chdir(os.path.join(DIR, 'app'))

# Generate self-signed cert if missing
cert_file = os.path.join(DIR, 'cert.pem')
key_file = os.path.join(DIR, 'key.pem')

if not os.path.exists(cert_file) or not os.path.exists(key_file):
    print('Generating self-signed cert...')
    os.system(f'openssl req -x509 -newkey rsa:4096 -keyout "{key_file}" '
              f'-out "{cert_file}" -days 365 -nodes -subj "/CN=localhost" '
              f'-addext "subjectAltName=DNS:localhost,IP:192.168.1.0/24"')

# Start HTTPS server
handler = http.server.SimpleHTTPRequestHandler
httpd = http.server.HTTPServer(('0.0.0.0', PORT), handler)

context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
context.load_cert_chain(cert_file, key_file)
httpd.socket = context.wrap_socket(httpd.socket, server_side=True)

# Print access info
import socket
hostname = socket.gethostname()
local_ip = socket.gethostbyname(hostname)
print('=' * 60)
print(f'  HTTPS server started')
print('=' * 60)
print(f'  PC   : https://localhost:{PORT}/')
print(f'  Phone: https://{local_ip}:{PORT}/')
print('=' * 60)
print('  Note: First visit requires trusting self-signed cert')
print('    Phone: tap Advanced - Proceed')
print('=' * 60)
print('')

try:
    httpd.serve_forever()
except KeyboardInterrupt:
    print('\nServer stopped')
