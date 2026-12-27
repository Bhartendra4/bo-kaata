"""Builds the scenery pictures. Run: python3 tools/make.py, open http://127.0.0.1:8766/maker.html and wait for DONE.
Game checks: open http://127.0.0.1:8766/test.html and read window.RESULT."""
import http.server,pathlib,re
root=pathlib.Path(__file__).resolve().parent.parent;img=root/'img';img.mkdir(exist_ok=True)
def test():
    s=(root/'index.html').read_text();mark="</script></body></html>";i=s.rindex('}\n'+mark)
    return s[:i]+(root/'tools/test.js').read_text()+s[i:]
def page():
    s=(root/'index.html').read_text();mark="let rz;addEventListener('resize'"
    assert s.count(mark)==1
    job=(root/'tools/scene.js').read_text()+"""
window.MAKE=async(names,q=1,N=40)=>{const put=(c,n,k)=>new Promise(r=>c.toBlob(async b=>{await fetch('/img/'+n,{method:'POST',body:b});r()},'image/webp',k));window.PROG='start';
 try{for(const n of names){const s=studio(n);await put(await s.men(24),n+'-men.webp',.88);await put(await s.expose(...VIEWS.tall,q,N),n+'-tall.webp',.8);await put(await s.expose(...VIEWS.wide,1.25*q,N),n+'-wide.webp',.8);s.done()}window.PROG='DONE'}catch(e){window.PROG='ERR '+e.stack}};
"""
    return s.replace('<script>\n{','<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>\n<script>\n{',1).replace(mark,job+mark)
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=str(root),**k)
    def end_headers(s): s.send_header('Cache-Control','no-store');super().end_headers()
    def do_GET(s):
        if s.path.startswith(('/maker.html','/test.html')):
            b=(page() if s.path[1]=='m' else test()).encode();s.send_response(200);s.send_header('Content-Type','text/html; charset=utf-8');s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b)
        else: super().do_GET()
    def do_POST(s):
        m=re.fullmatch(r'/img/([a-z]+-(?:men|tall|wide)\.webp)',s.path)
        if not m: s.send_error(400);return
        (img/m[1]).write_bytes(s.rfile.read(int(s.headers['Content-Length'])));s.send_response(200);s.end_headers()
if __name__=='__main__': http.server.ThreadingHTTPServer(('127.0.0.1',8766),H).serve_forever()
