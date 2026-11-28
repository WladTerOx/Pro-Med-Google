# Tasks: Consolidate the frontend deploy into one script

## 1. Create `/root/med-proxy/deploy.sh`

- [ ] 1.1 Write the script with `set -euo pipefail` and the four stages
      in order: build → sync `dist/` → `docker build` → recreate
      container.
- [ ] 1.2 Keep a single `PUBLIC_HOST="med.openaiua.fr"` variable, printed
      at the end of the run.
- [ ] 1.3 Create the `med-proxy` container with **no** `traefik.*` label.
- [ ] 1.4 After the recreate, assert the container's `traefik.*` label
      count is 0 and exit non-zero otherwise.
- [ ] 1.5 Verify the container is up and `http://localhost:8083` answers
      HTTP 200; print both the local URL and the public MCP URL.
- [ ] 1.6 `chmod +x`.

## 2. Remove the dead credential tooling

- [ ] 2.1 Copy `/root/med-auth/` to `/root/med-auth.bak-2026-11-28/`
      (backup for the operator's reference, not a live store).
- [ ] 2.2 Delete `/root/med-auth/`.
- [ ] 2.3 Confirm no script on the host emits a `basicauth.users` label:
      `grep -rl 'basicauth' /root --include='*.sh'` → empty.
- [ ] 2.4 Confirm `/root/med-proxy/deploy.sh` is the only script that
      recreates the `med-proxy` container.

## 3. Update references

- [ ] 3.1 `/root/docker-compose.yml` — comments referencing
      `/root/med-auth/regen-med-labels.sh` → `/root/med-proxy/deploy.sh`.
- [ ] 3.2 `openspec/specs/deployment-auth/spec.md` — updated by the
      delta in this change on archive.
- [ ] 3.3 `README.md` — deployment section mentions the new script.

## 4. Verify end to end

- [ ] 4.1 `openspec validate med-deploy-script-consolidation --strict`.
- [ ] 4.2 Run `/root/med-proxy/deploy.sh` end to end from a clean state.
- [ ] 4.3 Assert after the run: `https://med.openaiua.fr/` → 404,
      `https://med.openaiua.fr/mcp` → 401, `http://localhost:8083` → 200,
      `zabota.openaiua.fr` → 200, `n8n.srv1136762.hstgr.cloud` → 200.
- [ ] 4.4 Assert the freshly built bundle is the one being served
      (compare the asset hash in `dist/index.html` with the one in the
      container).

## 5. Close out

- [ ] 5.1 Audit + task entry in `summary/`.
- [ ] 5.2 `CHANGELOG.md` entry.
- [ ] 5.3 `git commit` + `git push`.
- [ ] 5.4 Archive the change.
