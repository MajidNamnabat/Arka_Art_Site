# Phase 7 · Private deployment

The production build runs on the Cloud machine at `http://127.0.0.1:3000/`. Open that address in the Cloud desktop browser. This loopback address belongs to the Cloud machine. There is no public domain or forwarded link. The Cloud launcher registered the service to restart on wake. The environment must remain available for access.

| Item | Location or state |
| --- | --- |
| Release | `frontend/releases/nava-f80HRf.tar.gz` and adjacent SHA-256 file |
| Installed app | `/workspace/work/phase7/current` |
| SQLite and backups | `/workspace/work/phase7/data` |
| Health | `GET /healthz` checks the settings record and returns 200 or 503 |
| Access | Loopback only, search indexing disabled, no admin credential initialized |
| Commerce | Sample catalog and unpaid order requests only |

## Verification

The Linux x64 build ran on Node 24.22.3. Verified the archive checksum before extraction. All nine Playwright tests passed on the extracted server with temporary test data and credentials. Checked the loopback binding, readiness, home, JavaScript, images, shop, cart, contact, admin, robots, sitemap and missing page. Restored a local snapshot into a new directory, started a second server and repeated the checks. The restored database contained nine products, zero sessions and an empty inbox. The test server was then stopped.

## Operate this installation

Run these commands in the Cloud terminal. The backup command writes a local snapshot and prints its path.

```sh
cd /workspace/work/phase7/current
export NAVA_DATA=/workspace/work/phase7/data
node scripts/smoke.mjs
node scripts/backup.mjs
```

For admin access, run `node scripts/admin.mjs` once in that same private terminal and save the printed password in a password manager. Use /admin on the same host. Keep customer information out of this preview. Local snapshots share the lifetime of the machine. Scheduled and off-host copies are not configured.

## Rebuild or roll back

1. From frontend on a matching Linux x64 host with Node 24, run `npm ci`, `npm run check` and `npm run release`. Build from clean source with no deployment credentials. The release includes native modules. Build again for a different platform.
2. In releases, verify the chosen archive using `sha256sum -c NAME.tar.gz.sha256`. Extract into a fresh directory. From frontend run `NAVA_TEST_RELEASE=/absolute/extracted/path npm test` with Chromium available. For a standard development checkout run `npm run build` again before using `npm start`.
3. Back up the current database before switching. Keep the prior app directory. Start the new release from its directory with `HOSTNAME=127.0.0.1 PORT=3000 NAVA_DATA=/absolute/data/path node server.js` after stopping the existing service. Keep the launcher pointed at the intended directory. Run the smoke check.
4. If checks fail, stop the new process and switch back to the prior release. For incompatible database changes run `node scripts/restore.mjs /path/to/snapshot.sqlite /new/empty-target` with a target that does not exist. Reconcile any writes since the snapshot before switching. Set NAVA_DATA to the restored directory and initialize a fresh admin credential. Preserve the previous data for recovery.
