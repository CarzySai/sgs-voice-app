#!/usr/bin/env python3
"""start.py - start SGS Voice Demo server (ASCII-only output)"""
import os
import sys
import subprocess
import socket
from pathlib import Path

ROOT = Path(__file__).parent.resolve()
APP_DIR = ROOT / 'app'
PORT = 8444  # 避开 KOOK 占用 8443


def check_python():
    print('[1/4] Checking Python...')
    if sys.version_info < (3, 6):
        print('  [ERROR] Python 3.6+ required')
        return False
    print('  OK Python %s' % sys.version.split()[0])
    return True


def check_cryptography():
    print('[2/4] Checking cryptography...')
    try:
        import cryptography
        print('  OK cryptography %s' % cryptography.__version__)
        return True
    except ImportError:
        print('  Installing cryptography...')
        try:
            subprocess.run([sys.executable, '-m', 'pip', 'install', 'cryptography', '-q'],
                          check=True, capture_output=True)
            print('  OK installed')
            return True
        except subprocess.CalledProcessError:
            print('  [ERROR] pip install cryptography failed')
            return False


def generate_cert_if_needed():
    print('[3/4] Checking HTTPS cert...')
    cert = ROOT / 'cert.pem'
    key = ROOT / 'key.pem'
    if cert.exists() and key.exists():
        print('  OK cert exists')
        return True
    print('  Generating cert (first run)...')
    try:
        from cryptography import x509
        from cryptography.hazmat.primitives import hashes, serialization
        from cryptography.hazmat.primitives.asymmetric import rsa
        from cryptography.x509.oid import NameOID
        import datetime, ipaddress

        k = rsa.generate_private_key(65537, 2048)
        subj = iss = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, 'localhost')])
        c = (
            x509.CertificateBuilder()
            .subject_name(subj).issuer_name(iss)
            .public_key(k.public_key())
            .serial_number(x509.random_serial_number())
            .not_valid_before(datetime.datetime.utcnow())
            .not_valid_after(datetime.datetime.utcnow() + datetime.timedelta(days=365))
            .add_extension(x509.SubjectAlternativeName([
                x509.DNSName('localhost'),
                x509.IPAddress(ipaddress.IPv4Address('127.0.0.1')),
            ]), critical=False)
            .sign(k, hashes.SHA256())
        )
        cert.write_bytes(c.public_bytes(serialization.Encoding.PEM))
        key.write_bytes(k.private_bytes(
            encoding=serialization.Encoding.PEM,
            format=serialization.PrivateFormat.TraditionalOpenSSL,
            encryption_algorithm=serialization.NoEncryption(),
        ))
        print('  OK cert generated')
        return True
    except Exception as e:
        print('  [ERROR] %s' % e)
        return False


def get_local_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(('223.5.5.5', 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return '127.0.0.1'


def start_server():
    ip = get_local_ip()
    print('[4/4] Starting HTTPS server...')
    print('')
    print('=' * 60)
    print('  SGS Voice Demo')
    print('=' * 60)
    print('  PC   : https://localhost:%d/' % PORT)
    print('  Phone: https://%s:%d/' % (ip, PORT))
    print('=' * 60)
    print('  Tips:')
    print('    1. Allow camera permission on phone')
    print('    2. If "Not Secure" - tap Advanced - Proceed')
    print('    3. Ctrl+C to stop')
    print('=' * 60)
    print('')

    # Set UTF-8 output for Python subprocess
    os.environ['PYTHONIOENCODING'] = 'utf-8'
    os.chdir(APP_DIR)

    # 直接调用 https_server.py（也是 ASCII 输出）
    script = ROOT / 'scripts' / 'https_server.py'
    try:
        # 用 subprocess + 强制 UTF-8
        env = os.environ.copy()
        env['PYTHONIOENCODING'] = 'utf-8'
        env['PYTHONUTF8'] = '1'
        result = subprocess.run(
            [sys.executable, '-u', str(script), str(PORT)],
            env=env
        )
        return result.returncode
    except KeyboardInterrupt:
        print('')
        print('[Stopped] Server stopped')
        return 0
    except Exception as e:
        print('[ERROR] %s' % e)
        return 1


def main():
    if not check_python():
        input('Press Enter to exit...')
        sys.exit(1)
    if not check_cryptography():
        input('Press Enter to exit...')
        sys.exit(1)
    if not generate_cert_if_needed():
        input('Press Enter to exit...')
        sys.exit(1)
    rc = start_server()
    input('Press Enter to exit...')
    sys.exit(rc)


if __name__ == '__main__':
    main()
