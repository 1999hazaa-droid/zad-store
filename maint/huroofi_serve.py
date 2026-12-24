"""خادم محلي يحاكي مسار الموقع /zad-store/ لاختبار games/huroofi."""
import functools, http.server, os, tempfile, threading
def serve():
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    d = tempfile.mkdtemp(); os.symlink(root, os.path.join(d, "zad-store"))
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=d))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return "http://127.0.0.1:%d/zad-store/" % s.server_address[1]
