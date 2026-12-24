# Puts dist/ on its private Cloudflare page. Publish only with Serena's OK.
#   bash publish.sh          updates the page and keeps its link
#   bash publish.sh --new    makes a new key, so any old link stops working, and prints the new link once. Never commit it.
set -e
cd "$(dirname "$0")"; bash build.sh
export CLOUDFLARE_ACCOUNT_ID=4a2df916bb8abcd3bd9d13d9c043ca3e CLOUDFLARE_API_TOKEN=${CLOUDFLARE_API_TOKEN:-dummy}      # the cloud session's proxy fills the real one in
npx -y wrangler@4.172.1 deploy
if [ "$1" = --new ]; then K=$(python3 -c 'import secrets;print(secrets.token_urlsafe(24))'); printf %s "$K" | npx -y wrangler@4.172.1 secret put GATE_KEY; echo "https://wsh-lookdev-room.neptune-archives.workers.dev/?k=$K"; fi
