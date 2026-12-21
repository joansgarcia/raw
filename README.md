<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/trace-wordmark-on-dark.svg">
    <img src="docs/brand/trace-wordmark-on-light.svg" alt="Trace" height="42">
  </picture>
</h1>

> **Status: under active development.** Trace is not yet ready for production or general use. The ingest protocol, commands, and data format may change without notice until the first stable release. Do not deploy it with data you cannot afford to lose.

It is an open-source, platform-agnostic engine for real-time error capture, grouping, and diagnosis, designed to be self-hosted on any server or cloud environment without heavy dependencies.

## Deployment

Trace is self-hosted. By default it needs no database server and no configuration file; it embeds SQLite, and its settings can be customized.

The [deployment guide](docs/deploy.md) covers Docker Compose, backups, upgrades and the reference capacity.

## Public contract

Trace is released with [semantic versioning](https://semver.org), and so are its SDK packages. The public contract of Trace is only:

- **the ingest protocol**: the HTTP API through which SDKs send Events to a Trace server;
- **the binary**: the `trc` commands, their flags and `TRACE_*` environment variables, the data directory it reads, and the image's volume, port and defaults.

The ingest protocol has no version of its own: it has one endpoint and one shape of Event, and it changes with the releases of Trace. A breaking change to either is listed in [`CHANGELOG.md`](CHANGELOG.md) and in the notes of the release that makes it. The Go packages in this repository are not part of the contract: they are the implementation of the binary, and they can change in any release. Do not import them.
