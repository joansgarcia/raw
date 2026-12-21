# Deployment

This guide takes an Operator from nothing to a Trace instance in production with Docker Compose, the one supported way to deploy Trace. Trace needs no database server and no configuration file: every setting is a flag of `trc serve` with a `TRACE_*` environment variable, and the flag wins over the variable.

## Requirements

- **Docker with Compose**, on linux/amd64 or linux/arm64.
- **A local disk for the volume.** Trace keeps its data in SQLite files in WAL mode and locks the directory with `flock`. Network file systems (NFS, SMB/CIFS, EFS and the like) break both, and can corrupt the data. A block volume attached to the machine, such as EBS or a cloud persistent disk, is a local disk.
- **One Trace container per volume.** A second one on the same volume exits with `data directory ... is in use by another process`. Trace keeps its data in SQLite inside a single process, so it does not scale horizontally.

### Capacity

The reference capacity is ~500 Events/s with an ingest p99 under 50 ms on 2 vCPU / 4 GB. The [benchmark](benchmark.md) measures the full ingest endpoint: 500 Events/s with a p99 of 10.4 ms, on a 16 GB macOS host with the server at `GOMAXPROCS=2`. A run on a real 2 vCPU / 4 GB machine is still pending.

## Run it

Trace runs from [`compose.yaml`](../compose.yaml), which every release attaches as an asset. It serves Trace on `127.0.0.1:8090`, for a trial on your machine or behind a reverse proxy.

Download the file of a release, not of `main`: it names the image of its release. The commands below take the newest stable release; to pin one, replace `latest/download` with `download/vX.Y.Z`.

The image `ghcr.io/joansgarcia/trace` runs as the `nonroot` user (uid 65532) on a distroless base, and stores its data in the volume `/data`. Tags: `X.Y.Z` for each release, `X.Y` for the newest stable patch of that minor version, and `latest` for the newest stable release. Pre-releases publish only their `X.Y.Z` tag. `compose.yaml` uses `X.Y`, so `docker compose pull` brings patches but never a new minor version.

```sh
mkdir trace && cd trace
curl -fsSLO https://github.com/joansgarcia/trace/releases/latest/download/compose.yaml
docker compose up -d --wait
curl -fsS http://127.0.0.1:8090/api/health
docker compose logs -f trace
```

Then [create the first Admin](#create-the-first-admin). `--wait` returns once the healthcheck of the image passes, which takes up to 30 s.

The image already sets `TRACE_HTTP=0.0.0.0:8090` and passes `serve --dir=/data`. To change a setting, set its `TRACE_*` variable under `environment` in `compose.yaml`.

A new named volume takes the right owner from the image. To use a host directory instead, give it to uid 65532 first: `sudo chown 65532:65532 /srv/trace`.

The port binds to `127.0.0.1`, so only the host reaches Trace. Trace has no built-in TLS, so do not publish the port on a public interface: the Ingest Keys would travel in plain text. To reach it from the internet, put [a reverse proxy](#behind-a-reverse-proxy) in front.

### Behind a reverse proxy

nginx, Traefik, a load balancer or a platform that terminates TLS all work with `compose.yaml`, if the proxy:

- **Terminates HTTPS.** Trace has no TLS of its own.
- **Sets `X-Forwarded-For` and `X-Forwarded-Proto`**, and Trace lists the proxy's address in `TRACE_TRUSTED_PROXIES`. Without both, Trace sees every request coming from the proxy, rate limits sign-ins of all clients together, and sends the session cookie without `Secure`. List only the proxy: Trace believes those headers from any address in the list.
- **Keeps the `Host` header** of the request. Trace rejects a sign-in or any other change with `403 csrf_rejected` unless the browser sends `Sec-Fetch-Site: same-origin` or an `Origin` equal to that host; older browsers send only the `Origin`.
- **Does not buffer `text/event-stream` responses**, or the Realtime streams of the UI (`GET /api/realtime`) arrive late or never. Trace sends `X-Accel-Buffering: no`, which nginx honors unless `proxy_ignore_headers` drops it. Trace writes a comment to an idle stream every 25 s, so a read timeout above 30 s keeps it open.
- **Keeps `ingest_key` out of its access log.** An SDK that cannot set headers sends the Ingest Key as the query parameter `?ingest_key=`. An Ingest Key is not a secret, but it should not pile up in logs.
- **Sends all traffic to one Trace.** There is one container per volume, with no replicas.

## Create the first Admin

There are two ways, and either one is enough.

**With the installation URL.** While no Admin exists, every start logs an installation URL, `http://<address>/bootstrap?token=<token>`. Open it, with the host you reach Trace on in place of the listen address (`0.0.0.0:8090` in the container), to create the first Admin. The token changes on every start and stops working once that Admin exists.

**With `trc admin create`**, without a browser. The command needs Trace stopped and a migrated data directory. A start of Trace migrates it, so `migrate apply` is only needed on a volume Trace never started on, or after an upgrade that has not started yet:

```sh
docker compose stop trace
docker compose run --rm trace migrate apply --dir=/data
docker compose run --rm trace admin create ana@example.com --name=Ana --dir=/data
docker compose up -d
```

It asks for the password twice, without echoing it. In a script, pass `--password-stdin` and `-T`, so Compose allocates no terminal, and pipe the password from your secret manager, so it never reaches a file:

```sh
pass show trace/ana | head -n1 |
  docker compose run --rm -T trace admin create ana@example.com --password-stdin --dir=/data
```

No flag takes the password. Once an Admin exists, `serve` logs no installation URL.

## Admins from the command line

If no Admin can sign in, replace the password of one. It ends every session of that Admin:

```sh
docker compose stop trace
docker compose run --rm trace admin set-password ana@example.com --dir=/data
docker compose start trace
```

`admin list` only reads, so it also works on a running instance:

```sh
docker compose exec trace /trc admin list --dir=/data
```

The commands apply the same rules as the web UI: a valid email that no other Admin has, and a password of at least 10 characters. Unlike an Admin added in the web UI, one created or given a password here does not have to change it at the first sign-in. With Trace running, `create` and `set-password` exit with code `3` and change nothing; with migrations pending, all three fail until you run `migrate apply`.

## Settings

| Flag                    | Environment variable        | Default in the image | Meaning                                                                                                                     |
| ----------------------- | --------------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `--http`                | `TRACE_HTTP`                | `0.0.0.0:8090`       | TCP address to listen on for HTTP                                                                                           |
| `--dir`                 | `TRACE_DIR`                 | `/data`              | data directory, created if it does not exist                                                                                |
| `--log-format`          | `TRACE_LOG_FORMAT`          | `text`               | log format: `json` or `text`                                                                                                |
| `--log-level`           | `TRACE_LOG_LEVEL`           | `info`               | minimum log level: `debug`, `info`, `warn` or `error`                                                                       |
| `--shutdown-timeout`    | `TRACE_SHUTDOWN_TIMEOUT`    | `10s`                | maximum time to wait for a graceful shutdown                                                                                |
| `--trusted-proxies`     | `TRACE_TRUSTED_PROXIES`     | none                 | comma-separated CIDRs of the reverse proxies whose `X-Forwarded-For` and `X-Forwarded-Proto` headers are trusted            |
| `--ingest-rate-limit`   | `TRACE_INGEST_RATE_LIMIT`   | `200`                | default rate limit of each Project, in Events/s, with a burst of 5 s of it (at least 100 Events); a Project may override it |
| `--ingest-max-pending`  | `TRACE_INGEST_MAX_PENDING`  | `100000`             | largest backlog of accepted Events not yet processed; beyond it, ingestion answers `503 ingest_overloaded`                  |
| `--sse-max-connections` | `TRACE_SSE_MAX_CONNECTIONS` | `100`                | largest number of open Realtime streams (`GET /api/realtime`); beyond it, a new one answers `503 realtime_overloaded`       |
| `--retention-days`      | `TRACE_RETENTION_DAYS`      | `0`                  | [retention period](#retention-period) in days, up to `36500`; `0` keeps Events forever                                      |

`docker compose run --rm trace serve --help` lists the same flags. Logs go to stdout.

`GET /api/health` answers `200 {"status":"ok"}` when both databases respond and the writer is alive, and `503` otherwise. The image declares a `HEALTHCHECK` that runs `trc healthcheck`, since the distroless base has no shell or `curl`. It calls `GET /api/health` on `TRACE_HTTP` and exits 0 on `200` and 1 otherwise. `docker ps` then shows the container as `healthy` or `unhealthy`. To move the port, change `TRACE_HTTP` rather than passing `--http` to `serve`, so the healthcheck follows it.

## The data directory

```
/data/
├── .lock          held by the running process
├── ingest.db      queue of accepted Events (+ -wal, -shm)
├── data.db        processed data: Projects, Issues, Events (+ -wal, -shm)
└── backups/       snapshots of data.db: trc-*, pre-restore-* and pre-migrate-*
```

An Event is durable in `ingest.db` once Trace answers `202`. Background workers move it to `data.db`. On shutdown, Events still in `ingest.db` stay there and are processed on the next start, so both files matter for a backup.

The image has no shell, so the commands below reach the volume through a throwaway `alpine` container.

### Retention period

By default Trace keeps every Event forever, so `data.db` grows without limit. To delete the old ones, set how many days to keep them, for every Project of the instance:

```yaml
environment:
  TRACE_RETENTION_DAYS: 90
```

Trace then deletes, on start and every hour, in the background:

- **Every Event received more than that many days ago.** An Issue that still has newer Events keeps its total counts of Events and Users, so they can be higher than the Events you can open.
- **Every Issue left without Events**, whatever its status. If its failure happens again, Trace creates a new open Issue: it is not a Regression, its counts start over, and it is open even if the old Issue was ignored.

The deletion cannot be undone, so [take a backup](#back-up-a-running-instance) before you turn it on or shorten the period. Copies in `backups/` keep the Events they hold; after restoring one, the next start deletes those that have expired since.

`data.db` stops growing but does not shrink: SQLite reuses the space of the deleted Events for new ones, and Trace does not run `VACUUM`.

## Backup and restore

There are two ways to back up Trace:

|                     | `trc backup`                                                          | Offline copy                                           |
| ------------------- | --------------------------------------------------------------------- | ------------------------------------------------------ |
| Trace keeps running | yes                                                                   | no                                                     |
| Contains            | `data.db`: Admins, Projects, Ingest Keys, Issues and processed Events | the whole volume, with the Events still in `ingest.db` |

### Back up a running instance

```sh
docker compose exec trace /trc backup --dir=/data
# backup written to /data/backups/trc-20261204T093000Z.db
docker compose cp trace:/data/backups/trc-20261204T093000Z.db .
```

Without Compose, it is `docker exec <container> /trc backup --dir=/data`. The command only reads `data.db`, and checks the integrity of the copy before it reports it. `--out` writes the copy to another path inside the container; it never overwrites a file. Keep a copy outside the volume. Trace never deletes the files in `backups/` on its own, so remove the old ones.

`trc backup list` shows the copies in `backups/`, newest first, with what each holds. It only reads them, so it also works with Trace running:

```sh
docker compose exec trace /trc backup list --dir=/data
# CREATED (UTC)        KIND         PROJECTS  ISSUES  SIZE      FILE
# 2026-12-05 08:12:40  pre-restore  3         412     12.4 MiB  pre-restore-20261205T081240.512Z.db
# 2026-12-04 09:30:00  backup       3         398     12.1 MiB  trc-20261204T093000Z.db
```

It counts the Projects an Admin has not deleted and their Issues, and shows `?` for a copy it cannot read. A `pre-migrate-*` name carries no time, so its date is the file's modification time.

### Copy the backups off the server

A server keeps its volume on one disk, so a backup that stays on it goes down with it. This script takes a backup, copies it out of the volume, deletes it there, and moves it to another machine. It goes next to `compose.yaml`, here `/srv/trace`:

```sh
#!/bin/sh
# /srv/trace/backup.sh
set -eu
cd "$(dirname "$0")"
file=$(docker compose exec -T trace /trc backup --dir=/data | sed -n 's/^backup written to //p')
[ -n "$file" ] || { echo "trc backup reported no file" >&2; exit 1; }
mkdir -p backups
docker compose cp "trace:$file" backups/
docker run --rm --quiet -v trc_data:/data alpine rm "$file"
rsync -a --remove-source-files backups/ backup@backup.example.com:trace/
```

Replace the `rsync` line with whatever stores your copies, such as `rclone move backups/ remote:trace/` for object storage. Make it executable (`chmod +x backup.sh`) and run it once by hand. Then schedule it with `crontab -e`, as a user that can run `docker`, every day at 03:15:

```
15 3 * * * /srv/trace/backup.sh >>/var/log/trc-backup.log 2>&1
```

Delete old copies on the other machine as you see fit, and restore one now and then to check that it works.

### Restore a backup

`trc restore` replaces `data.db`, so stop Trace first. With Trace running it exits with code `3` and changes nothing.

```sh
docker compose stop trace
docker compose run --rm -v "$PWD":/restore:ro trace \
  restore /restore/trc-20261204T093000Z.db --dir=/data
docker compose start trace
```

For a backup that is still in the volume, drop `-v` and pass its path, `/data/backups/<file>`. The file must be readable by uid 65532.

Before it changes anything, the command checks the integrity of the backup and refuses one with a newer schema than the image; an older one is migrated on the next start. It moves the current `data.db` to `backups/pre-restore-<UTC>.db`, so `trc restore --undo`, which restores the newest of those files, undoes the restore. A second `--undo` redoes it. The exception is a `data.db` too damaged to take its WAL into it: the WAL is then kept as `pre-restore-<UTC>.db-wal`, and `trc restore` refuses the pair, which is only good for recovery with SQLite tools; `--undo` skips it and restores the newest copy before it. If there was no `data.db` to move, the restore leaves an empty `pre-restore-<UTC>.db` instead, and `--undo` refuses rather than restore the copy of an earlier restore.

Every restore leaves a `pre-restore-*` copy. `trc backup prune --keep=<n>` deletes those older than the `n` newest that `trc restore` accepts, together with the `-wal` file beside each one it deletes, and leaves the other copies alone. `--keep=1` keeps the copy that `--undo` needs:

```sh
docker compose exec trace /trc backup prune --keep=1 --dir=/data
```

`ingest.db` is kept: the Events still queued in it are processed into the restored data on the next start.

### Offline copy

Stop Trace, copy the volume, and start it again:

```sh
docker compose stop trace
docker run --rm -v trc_data:/data:ro -v "$PWD":/backup alpine \
  tar -czf /backup/trc-$(date +%F).tar.gz -C /data --exclude=.lock .
docker compose start trace
```

Do not copy the `.db` files of a running instance: the copy can mix two moments and miss the WAL. Use `trc backup` instead.

To restore it, replace the contents of the volume with the copy:

```sh
docker compose stop trace
docker run --rm -v trc_data:/data -v "$PWD":/backup alpine sh -c '
  find /data -mindepth 1 -delete &&
  tar -xzf /backup/trc-2026-11-27.tar.gz -C /data &&
  chown -R 65532:65532 /data'
docker compose start trace
```

### The pre-migrate backups

Before a new version migrates the schema of `data.db`, Trace writes a consistent snapshot of it to `backups/pre-migrate-<from>-<to>.db`, where `<from>` and `<to>` are the schema versions. It is the way back if an upgrade goes wrong. It is not a substitute for regular backups: it exists only for migrations, and Trace never deletes old snapshots, so remove them once you trust the new version.

## Upgrade

Migrations run on start, before Trace listens. Take an offline copy, change the tag in `compose.yaml`, then:

```sh
docker compose pull
docker compose up -d
```

To migrate before starting the new image, or to check the schema versions without changing anything:

```sh
docker compose stop trace
docker compose run --rm trace migrate apply --dir=/data
docker compose run --rm trace migrate status --dir=/data --json
```

`trc migrate apply` writes the same pre-migrate snapshot as a start does. It takes the directory lock, so with Trace running it exits with code `3` and changes nothing. `trc migrate status` only reads, so it also works on a running instance (`docker compose exec trace /trc migrate status --dir=/data`).

On SIGTERM, Trace stops accepting requests, commits what it has accepted, and leaves unprocessed Events in `ingest.db` for the next start, within `--shutdown-timeout`. Nothing accepted is lost across the restart.

Trace refuses to start if a file's schema is newer than the image (`... schema version N is newer than this binary supports`), so an accidental downgrade cannot damage the data. To roll back an upgrade that migrated `data.db`:

```sh
docker compose stop trace
docker run --rm -v trc_data:/data alpine sh -c '
  mkdir -p /data/rollback &&
  mv /data/data.db* /data/rollback/ &&
  cp /data/backups/pre-migrate-<from>-<to>.db /data/data.db &&
  chown -R 65532:65532 /data'
# Put the old tag back in compose.yaml.
docker compose up -d
```

Changes made after the upgrade are lost. If the upgrade also migrated `ingest.db`, the old image refuses it: restore the offline copy you took before the upgrade.
