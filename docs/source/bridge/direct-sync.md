# Automatic document synchronization

Place canonical Pandoc Markdown (`.md` or `.markdown`) in `docs/source/bridge/`. The Bridge generates GitHub reading copies under `docs/published/bridge/` automatically after a source commit to `main`.

## Source protection

- [ ] Edit only the canonical source.
- [ ] Leave managed reading copies to the Bridge.

An unsupported conversion stops with a diagnostic; existing reading copies remain protected.[^policy]

[^policy]: The configured deletion policy retains orphaned copies for review.
