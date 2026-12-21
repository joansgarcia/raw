# Security Policy

## Supported Versions

Trace is pre-1.0. Only the latest release receives security fixes.

| Component                    | Supported |
| ---------------------------- | --------- |
| Trace server (latest `v0.x`) | ✅        |
| `@trcjs/node` (latest)         | ✅        |
| Older releases               | ❌        |

## Reporting a Vulnerability

**Do not open a public issue.** Report it privately through
[GitHub Security Advisories](https://github.com/joansgarcia/trace/security/advisories/new).

Please include:

- Affected component and version
- Steps to reproduce or a proof of concept
- Impact (what an attacker can do)

### What to expect

- **Acknowledgement** within 3 business days.
- **Initial assessment** within 7 days, telling you whether the report is accepted.
- **If accepted:** we fix it, publish a release and a GitHub Security Advisory
  (with a CVE when applicable), and credit you unless you prefer otherwise.
- **If declined:** we explain why.

Please give us a reasonable time to release a fix before disclosing publicly
(90 days by default).

## Scope

In scope: the Trace server, its HTTP APIs, the UI, and the official SDKs in `sdks/`.

Out of scope: vulnerabilities in third-party dependencies already reported upstream,
and issues that require an already compromised host.
