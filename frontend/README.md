# NAVA · Storefront and CMS

Use Node.js 24 and npm inside this directory. The Next.js app serves both the Persian storefront and the admin panel.

## Local setup

```sh
npm ci
npm run admin
npm run build
npm start
```

Open http://localhost:3000/admin. The admin command prints a random password once. Run it in a private terminal and store the result in a password manager. Only the scrypt verifier and salt are saved. There is no default password. To rotate the password and revoke sessions run `npm run admin -- --reset`. Sessions expire after eight hours. There is one administrator role. Customer registration is disabled.

For development use `npm run dev` instead of building and starting. For hosting use HTTPS, preserve the original Host header and provide a writable persistent directory outside the web root using NAVA_DATA. Set the same absolute path for admin, server and backup commands. Default storage is the ignored .data directory. Do not mount it under public. This design assumes one persistent server with local disk and Node's built-in SQLite. Serverless ephemeral filesystems and multiple replicas require a different storage configuration.

## Managing the shop

- The first request populates SQLite from data.json with nine sample products, three collections and three articles. The seed includes 20 sample units per product across options. Check actual inventory, imagery, prices in toman, brand and copy before accepting public orders. Changing the seed does not overwrite existing records.
- In محصولات and یادداشت‌ها use افزودن to create an entry. Use a unique lowercase English slug with hyphens. Check انتشار عمومی to publish. Unchecking it archives the entry. A stale form fails if an edit or reservation changed that version. Refresh before retrying.
- In کالکشن‌ها edit ranges and covers. Collections are public. Keep the initial collection paths and featured pieces available while their links are in the homepage and guide templates.
- رسانه‌ها accepts public JPEG, WebP and PNG images up to 5 MiB and 20 megapixels. The server decodes, resizes and re-encodes WebP. Select images by caption in editors. Only unused uploaded images can be removed. Private inquiry attachments are stored separately from public listings and require a valid admin session to view.
- تنظیمات سایت edits the wordmark, title, description, homepage text, studio introduction and search indexing. Indexing starts disabled. Public page content is read on request. Reload an already open tab to retrieve changes.
- درخواست‌ها receives inquiries and unpaid order requests with contact information. Follow up manually. No outbound messaging, shipping quotes, tax calculation or payment processing is configured. The server checks quantity, selected options and quoted prices against current products. Accepted requests reserve stock immediately. An identical retry with the same submission key returns the existing reference. Cancellation restores stock once and is final. Reservations do not expire automatically. Review pending requests regularly.
- Before a public launch, configure abuse controls for reservations, decide retention and deletion policies for customer data, and verify recovery on the target host. The application has basic global rate limits. It does not verify customer emails.

## Backup and recovery

After first startup run `npm run backup`. It snapshots shop.sqlite including uploaded files, checks integrity and clears sessions and rate counters in the copy. Backups contain personal information. Store protected off-host copies and schedule regular snapshots during deployment. To recover, stop the app, select a fresh empty NAVA_DATA directory with restricted permissions, copy the verified snapshot there as shop.sqlite, run npm run admin for a new credential and restart. Keep the old directory until verification is complete.

## Verification

Run `npm run check` and `npm run build`, then `npx playwright install chromium` and `npm test`. For an installed Chromium use `CHROMIUM_PATH=/usr/bin/chromium npm test`. Tests use an isolated temporary database, temporary admin and port 3095. The production database and credentials are not used in tests.

## Phase 6 · Search and images

Set NAVA_SITE_URL to the final public origin including https at server startup. Leave it unset for local development. This enables canonical links and product JSON-LD with prices in Iranian rials. Store prices are in toman. Keep indexing off in the CMS until the catalog, domain and public content are approved. With indexing off, robots.txt disallows crawling and sitemap.xml has no entries. With indexing enabled and an origin configured, check both endpoints on the public host. Robots directives do not provide access control.

After replacing bundled WebP originals with images of the same dimensions, run `node scripts/images.mjs` before rebuilding. This regenerates the 224 and 384 pixel variants plus 416 pixel category images. Static images can be cached for seven days. CMS uploads use their own media endpoint.

## Phase 7 · Private deployment

See [release verification and recovery](../docs/phase-7.md). Run `npm run release` to create the standalone archive and checksum.
