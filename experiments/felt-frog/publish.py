"""Put dist/index.html on its private Cloudflare page. Build first with build.sh. Publish only with Serena's OK (given December 23, 2026).
python3 publish.py          updates the page and keeps its link
python3 publish.py --new    makes a new key, so the old link stops working, and prints the new link once. Never commit it."""
import json,os,secrets,subprocess,sys
H=os.path.dirname(os.path.abspath(__file__)); NAME='wsh-frog-test'; new='--new' in sys.argv; key=secrets.token_urlsafe(24)
API='https://api.cloudflare.com/client/v4/accounts/4a2df916bb8abcd3bd9d13d9c043ca3e/workers/scripts/'+NAME; AUTH=['-H','Authorization: Bearer '+os.environ.get('CLOUDFLARE_API_TOKEN','dummy')]      # the cloud session's proxy fills the real one in
def call(*a):
    d=json.loads(subprocess.run(['curl','-sS',*AUTH,*a],capture_output=True,text=True,check=True).stdout); print(d.get('success'),d.get('errors'))
    if not d.get('success'): sys.exit(1)
meta=dict(main_module='worker.js',compatibility_date='2026-12-01',bindings=[dict(type='secret_text',name='GATE_KEY',text=key)] if new else [])
if not new: meta['keep_bindings']=['secret_text']
m='/tmp/wsh-frog-meta.json'; fd=os.open(m,os.O_WRONLY|os.O_CREAT|os.O_TRUNC,0o600); os.write(fd,json.dumps(meta).encode()); os.close(fd)
try: call('-X','PUT',API,'-F',f'metadata=@{m};type=application/json','-F',f'worker.js=@{H}/worker.js;type=application/javascript+module','-F',f'index.html=@{H}/dist/index.html;type=text/plain')
finally: os.remove(m)
call('-X','POST',API+'/subdomain','-H','Content-Type: application/json','-d','{"enabled":true,"previews_enabled":false}')
print(f'https://{NAME}.neptune-archives.workers.dev/'+(f'?k={key}' if new else ''))
