# Two workbooks in one application

The root Next.js app serves both workbooks. Separate root layouts keep typography, theme preferences and print styles independent. The design routes re-export the implementation in `design-system/src`. The original Design System commit `e6971ba` is a parent of the import commit. Its full tree is available there.

## Build and verify

Run `npm ci`, `npm test`, `npm run build` and `npm start` from the repository root. Use `npm run dev` for development. The root scripts compile the Design System Tailwind 4 stylesheet separately from the brand Tailwind 3 theme. Re-run `node scripts/design-css.mjs` after changing design styles or utilities during development.

Use a separate checkout for the optional standalone Next.js 16 build in `design-system/` so it resolves its own Next and React versions. The integrated application uses the root lockfile and Next.js runtime.

## Moving projects

Browser storage is scoped to an origin. On the same origin, the app continues reading `dsw:projects` and `mtb_answers_v1` separately. For another origin or storage mode, open each original project, choose **Export → Project backup (JSON)** and download it. At the destination, select **Import** on `/projects`, review the project name and saved section count, then confirm. Every import creates an independent project. Verify the worksheets and regenerate any share links before retiring the old deployment.

The v1 format carries the project name and worksheet data. Account ownership, sharing, billing, audit logs and release table records stay outside this file. Other backup versions need conversion before import. Keep the original files until verification is complete.

## Optional Supabase storage

Design projects default to browser storage even on an existing brand deployment. Local share links are previews in that browser. To enable cloud projects on a brand database, apply the **root** migrations in order, skipping the existing 0001 migration if already installed. Use the same Supabase URL and anonymous key as the brand app. Add the site's `/auth/callback?next=/projects` to the permitted redirect URLs. Set `NEXT_PUBLIC_DESIGN_CLOUD=true` and rebuild. Sign in before creating cloud projects. Changing this setting switches storage without copying user data.

The root 0002 migration reuses the existing profiles and account trigger. The nested migration directory is for standalone installations only. If the target database already has projects, audit_log or releases tables from a different installation, reconcile those schemas before applying migrations.

Test a private project as its owner and a second account. Only the owner should see it on the dashboard. Open a generated share URL in a private window and verify that revoking the link removes read access on reload. Brand purchase restrictions remain in the brand workbook. No new pricing or paid access rule is enabled.
