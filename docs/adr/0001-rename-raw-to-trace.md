# Rename the product from raw to Trace

## Context

The product was called raw, with the `rw` binary, `RAW_*` variables and the `@rwhq/*` npm scope. The name was generic ("raw" is an ordinary English word), hard to search for, and the `rw` binary name did not read as the product. A new brand, Trace, was designed (see `docs/brand/`).

## Decision

The product is named **Trace** everywhere it is user-visible, installable or referenced:

- Binary `trc` (`tr` was rejected because it collides with `/usr/bin/tr`).
- Environment variables `TRACE_*`, data directory and volume `trc_data`.
- npm scope `@trcjs/*` (provisional: the final scope is not decided), SDK object `trace`.
- Go module `github.com/joansgarcia/trace`, image `ghcr.io/joansgarcia/trace`.
- Brand-bearing identifiers: `X-Trace-Ingest-Key`, Ingest Key prefix `trc_`, cookie `trc_session`.

**Raw Event** stays: it is a domain term (an Event as an SDK sends it before storage), defined in `GLOSSARY.md`, and not the product name. The file `core/engine/raw.go` and the `RawEvent` type keep their names for that reason.

There is no backward compatibility: no `RAW_*` fallbacks, no data migration, no alias for `rw`. Nobody used the project yet.

## Consequences

- Every operator and SDK user must update commands, variables, header and package names. The CHANGELOG lists them.
- Existing data directories named `raw_data` must be moved by hand.
- Publishing the packages and image, and renaming the GitHub repository, are separate steps that need the owner's approval.
