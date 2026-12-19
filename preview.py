"""Local-only preview. Run with Python 3.9+ from any directory."""
import gzip, io, pathlib, urllib.parse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
ROOT=pathlib.Path(__file__).resolve().parent
PREFIX='/portofolio-zidan/'
class Preview(SimpleHTTPRequestHandler):
    def send_head(self):
        path=urllib.parse.unquote(urllib.parse.urlsplit(self.path).path)
        if path in ('/','/portofolio-zidan'):
            self.send_response(302)
            self.send_header('Location',PREFIX)
            self.end_headers()
            return
        if not path.startswith(PREFIX):
            self.send_error(404)
            return
        rel=path[len(PREFIX):] or 'index.html'
        f=(ROOT/rel).resolve()
        if ROOT not in f.parents or not f.is_file() or f.suffix not in {'.woff2','.css','.html','.js','.jpg','.svg','.webp'}:
            self.send_error(404)
            return
        data=f.read_bytes()
        self.send_response(200)
        self.send_header('Content-Type',self.guess_type(str(f)))
        if 'gzip' in self.headers.get('Accept-Encoding','') and f.suffix in {'.css','.html','.js','.svg'}:
            data=gzip.compress(data,compresslevel=6)
            self.send_header('Content-Encoding','gzip')
            self.send_header('Vary','Accept-Encoding')
        self.send_header('Content-Length',str(len(data)))
        self.send_header('Cache-Control','no-cache')
        self.end_headers()
        return io.BytesIO(data)
if __name__=='__main__':
    print('http://127.0.0.1:8134'+PREFIX,flush=True)
    ThreadingHTTPServer(('127.0.0.1',8134),Preview).serve_forever()
