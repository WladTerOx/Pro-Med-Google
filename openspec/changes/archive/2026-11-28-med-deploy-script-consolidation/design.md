# Design: Consolidate the frontend deploy into one script

## D1 — One script, one path

**Context.** Two scripts, two directories, two responsibilities:

| Script | Did | Still does |
|---|---|---|
| `/root/med-auth/regen-med-labels.sh` | emit basic-auth labels + recreate `med-proxy` | recreate `med-proxy` (no labels) |
| `/root/med-auth/{add,del,list}-med-user.sh` | manage the htpasswd store | nothing — the store is unread |

The frontend deploy itself — build, sync, image, container — was never
scripted and had to be done as four manual commands.

**Decision.** One script, `/root/med-proxy/deploy.sh`, living next to
the Dockerfile and `dist/` it deploys. It owns the whole pipeline and
knows the public hostname.

**Why `/root/med-proxy/` and not `/root/Projects/Pro-Med-Google/`?**
The script operates on two trees: the Vite sources in the app repo and
the Docker context in `/root/med-proxy`. Its natural home is the
Docker context — the thing it actually produces. It also keeps the
source repo free of host-specific absolute paths, which would be
useless to anyone cloning the repo.

**Consequence.** `/root/med-auth/` is deleted. Its htpasswd is copied
to `/root/med-auth.bak-2026-11-28/` — a backup the operator can read,
not a live credential store. If the frontend is ever republished with
basic-auth, the tooling comes back; nothing is lost, only parked.

## D2 — What the deploy script must never do

The host is MCP-only. The single most dangerous failure mode for this
script is publishing the frontend by accident — e.g. by copying a
`--label traefik.enable=true` from an old snippet.

**Decision.** The container creation block carries **no** `traefik.*`
label, and the script asserts that after the recreate:

```bash
docker inspect med-proxy → count of traefik.* labels MUST be 0
```

If the count is not zero, the script fails loudly rather than leaving a
publicly reachable frontend behind.

The `PUBLIC_HOST` variable is kept even though it is currently unused
by any label, because it is the single place the hostname lives and
because re-enabling publication later should be a one-line change. It
is printed at the end of every run so a stale value is visible.

**Trade-off.** Keeping an unused variable is mild clutter; the
alternative — no variable at all — is exactly how `med.openaiua.cloud`
survived in three `--label` arguments and had to be hunted down. The
variable is the cheaper side of that trade.

## D3 — Failure modes and what the script does about them

| Failure | Detection | Response |
|---|---|---|
| `npm run build` fails (TS error) | non-zero exit | `set -e` aborts before touching `dist/` — the previous good bundle stays in place |
| `dist/` copy fails | non-zero exit | aborts before the image build; the running container is untouched |
| `docker build` fails | non-zero exit | aborts before the container recreate; the **running** container keeps serving the previous bundle |
| container fails to start | `docker ps` check at the end | script exits 1 with the log hint |
| labels accidentally present | label count assertion | script exits 1 and prints the offending labels |

The ordering matters: **the container is recreated last**, so a failure
anywhere earlier leaves the currently-serving container intact. The
worst case is "the deploy failed and the old version is still live" —
not "the deploy failed and nothing is running".

## D4 — Blast radius

| Surface | Change | Risk |
|---|---|---|
| `https://med.openaiua.fr/` | 404 | None — unchanged by this change |
| `https://med.openaiua.fr/mcp` | 401/200 | None |
| `http://localhost:8083` | 200 | Bundle content changes on every deploy (intended) |
| `/root/med-auth/` | removed | Low — backup kept; nothing read the store |
| `/root/med-proxy/deploy.sh` | new | Low — additive |
| `openspec/specs/deployment-auth/spec.md` | updated | None |
