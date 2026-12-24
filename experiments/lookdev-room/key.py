"""Make a new key for the room's private page and print the new links once. Any old links stop working. Never commit them.
Run it after the page has been published once. Changing only a guest's link: raise GUEST_ROUND in worker.js instead."""
import hashlib, json, os, re, secrets, subprocess, sys, tempfile
NAME = 'wsh-lookdev-room'; key = secrets.token_urlsafe(24)
with tempfile.NamedTemporaryFile('w', suffix='.json') as m:
    json.dump(dict(name='GATE_KEY', text=key, type='secret_text'), m); m.flush()
    r = subprocess.run(['curl', '-sS', '-m', '40', '-X', 'PUT', f'https://api.cloudflare.com/client/v4/accounts/4a2df916bb8abcd3bd9d13d9c043ca3e/workers/scripts/{NAME}/secrets', '-H', 'Authorization: Bearer ' + os.environ.get('CLOUDFLARE_API_TOKEN', 'dummy'), '-H', 'Content-Type: application/json', '-d', '@' + m.name], capture_output=True, text=True)
d = json.loads(r.stdout or '{}')
if not d.get('success'): sys.exit(f"{d.get('errors')} {r.stderr[-300:]}")
rnd = re.search(r'GUEST_ROUND = (\d+)', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'worker.js')).read())[1]; at = f'https://{NAME}.neptune-archives.workers.dev/'
print('Serena:', at + '?k=' + key); print('Guest: ', at + 'g/' + hashlib.sha256(f'wsh-lookdev-guest-{rnd}:{key}'.encode()).hexdigest() + '/')
