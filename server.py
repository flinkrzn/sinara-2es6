from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import subprocess
import sys
subprocess.run([sys.executable,'route.py'],check=True)
ThreadingHTTPServer(('0.0.0.0',3000),SimpleHTTPRequestHandler).serve_forever()
