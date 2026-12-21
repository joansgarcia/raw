# Changelog

The changes of the Trace server that an Operator or an SDK author has to act on: the binary (`trc`) and the ingest protocol. The notes of each [release](https://github.com/joansgarcia/trace/releases) list every change. The SDK packages are [released on their own](docs/sdk-js-release.md) and are not listed here.

The server follows [semantic versioning](https://semver.org). The ingest protocol has no version of its own, so a change that breaks it is listed here under "⚠️ Breaking changes", with the old form and the new one.

## Unreleased

### ⚠️ Breaking changes

The product is renamed from raw to Trace. There is no compatibility layer: the old names stop working.

- The binary `rw` is now `trc`.
- The `RAW_*` environment variables are now `TRACE_*` (for example `RAW_HTTP` is `TRACE_HTTP`).
- The default data directory `raw_data` and the image volume `raw_data` are now `trc_data`. Move the data before you upgrade.
- The ingest header `X-Raw-Ingest-Key` is now `X-Trace-Ingest-Key`.
- New Ingest Keys start with `trc_` instead of `raw_`, the session cookie is `trc_session`, and backups are named `trc-<UTC>.db`. Existing keys and backups keep working as data, but SDKs must send the new header.
- The image is `ghcr.io/joansgarcia/trace` and the Compose service is `trace`.
