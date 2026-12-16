import http.server, json, socketserver, sys, os
os.chdir('/home/sandbox/nursery-stars')
class H(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        n = int(self.headers.get('content-length', 0))
        data = self.rfile.read(n)
        open('/tmp/audio-test-result.json', 'wb').write(data)
        self.send_response(200); self.send_header('content-length','2'); self.end_headers(); self.wfile.write(b'ok')
    def log_message(self, *a): pass
socketserver.TCPServer.allow_reuse_address = True
http.server.ThreadingHTTPServer(('127.0.0.1', 8123), H).serve_forever()
