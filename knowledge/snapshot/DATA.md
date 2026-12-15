# Working with knowledge.json

UTF-8 JSON, version 1. Paths are repository-relative with forward slashes. Source links use the full commit. IDs belong to this snapshot. Preserve punctuation and case.

| Key | Meaning |
|---|---|
| files | Path to compiler inventory row plus area, SHA-256, source URL and optional metadata. Join resource_id to compiler/registry.json → resources[].id. Git oid and raw file SHA-256 are different identifiers. |
| topics | Ordered guide sections. Each has a scope, title, body, evidence paths and register keys. Source describes static implementation, Design describes intent, Evidence reconciles project records. |
| records | Namespaced Visual, Collection, Sheet and Audio keys. Each record retains its register fields. Join Sheet subjects and Collection members to Visual IDs. The paths list combines recorded references and plans with plan files matched by exact assignment ID and revision suffix. Presence conveys no approval. |
| decisions | Log-qualified ID, heading, path and one-based line number. The project log skips D-039 and D-040 by design. |
| review | Compiler review entries keyed by resource ID in each row. Review applies to the whole group. |
| counts | Repository Compiler counts. These describe grouped resources and tracked paths, independently of art and sound identities. |

For game/src and game/test JavaScript, imports lists static import statements with local paths resolved. imported_by points back to direct consumers including tests. exports lists leading named declarations. These are navigation aids. Dynamic loading, multiple names in a single declaration, re-exports and transitive coverage may be absent. The asset_role field classifies files under assets by build hash, extension or directory. manifest_match records exact path, size and SHA-256 matches from concept-art/manifest.tsv.

## Example queries

Run from the unpacked library with jq.

```sh
jq '.records["Visual/CH-34"], .records["Sheet/CH-34-expressions"]' knowledge.json
jq '.files["game/src/core/growth.js"].imported_by' knowledge.json
jq -r '.files | to_entries[] | select(.value.asset_role == "Build payload") | .key' knowledge.json
jq '.decisions[] | select(.id | endswith("/D-034"))' knowledge.json
```

## Recheck the compiler output

Use [Repository Compiler at 80c9ac6](https://github.com/sonomaserena/Repository-Compiler/tree/80c9ac6bb2c29acea4520a40b78c0da47023b678) with its documented Python requirements. From the compiler checkout, set GAME to a complete game clone and LIB to this unpacked external library. Keep the hidden compiler checksum manifest.

```sh
python -B -m compiler check "$GAME" --ref 598befb43bd12ac754ae72f76279b3b19ac3abab -o "$LIB/compiler"
```

To regenerate the compiler layer in a new external directory, use compile with the same revision and --enrichment "$LIB/compiler/enrichment.json". The 61 descriptions are fingerprint-bound. The guide, domain crosswalk and offline viewer are a separate editorial snapshot. A compiler update alone does not refresh them. Reconcile their evidence against any new revision before reuse.
