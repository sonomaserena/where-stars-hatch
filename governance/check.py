"""Read-only contributor completion check. Fetch all origin heads before running."""
import argparse
import re
import subprocess
from pathlib import Path

def git(*args):
    return subprocess.check_output(["git", *args], text=True).strip()

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--verify", metavar="COMMIT", help="verify committed governance and inclusion on remote main")
    args = parser.parse_args()
    root = Path(git("rev-parse", "--show-toplevel"))
    def read(path):
        return git("show", f"origin/main:{path}") if args.verify else (root / path).read_text()
    faults = []
    if git("rev-parse", "--is-shallow-repository") == "true":
        faults.append("Fetch full history to classify ancestry.")
    register = dict(re.findall(r"^\| `([^`]+)` \| `([0-9a-f]{40})`", read("governance/branches.md"), re.M))
    listing = git("for-each-ref", "--format=%(refname:strip=3) %(objectname) %(symref)", "refs/remotes/origin/")
    heads = {}
    for line in listing.splitlines():
        fields = line.split()
        if len(fields) == 2 and fields[0] != "main":
            heads[fields[0]] = fields[1]
    for branch in sorted(set(heads) | set(register)):
        if heads.get(branch) != register.get(branch):
            faults.append(f"Reconcile {branch}: recorded={register.get(branch)} fetched={heads.get(branch)}")
    rules = read("AGENTS.md")
    for token in ("## Founder repository governance", "Claude Chat", "ChatGPT", "Codex", "remote main"):
        if token not in rules: faults.append(f"Missing AGENTS entry: {token}")
    for path, token in [("README.md","blob/main/AGENTS.md"),("CLAUDE.md","@AGENTS.md")]:
        if token not in read(path): faults.append(f"Missing startup pointer in {path}")
    for path in ("README.md","CLAUDE.md","AGENTS.md","concept-art/README.md","design/decisions.md","research/hybrid-asset-production-plan.md","asset-foundry/integration/README.md"):
        if re.search(r"this private repository|the repository is private|repository \(private;",read(path),re.I):
            faults.append(f"Review stale visibility language in {path}")
    if args.verify:
        advertised = {name.removeprefix("refs/heads/"): sha for sha,name in
                      (line.split() for line in git("ls-remote","--heads","origin").splitlines())}
        if advertised != {**heads,"main":git("rev-parse","origin/main")}:
            faults.append("Remote heads changed or fetch was incomplete; fetch and rerun.")
        commit = git("rev-parse","--verify",args.verify+"^{commit}")
        if subprocess.run(["git","merge-base","--is-ancestor",commit,"origin/main"]).returncode:
            faults.append(f"{commit} absent from origin/main")
    print(f"{len(heads)} non-main remote heads checked.")
    if faults: raise SystemExit("\n".join(faults))
    print("Branch register and shared instruction entry points agree.")

if __name__ == "__main__":
    main()
