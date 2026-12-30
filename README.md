# Ashtalakshmi Infra Developers

The site runs locally with a persistent embedded PostgreSQL demo. It also has a Supabase adapter for production. The two databases are independent.

## Run locally

Use Node 22.21 or newer and npm. From the project root, run

```powershell
npm ci
npm run dev
```

Open the URL Vite prints, normally [localhost:5173](http://localhost:5173). The owner workspace is at [localhost:5173/admin](http://localhost:5173/admin). Use `demo@example.com` and the generated password in `.demo/admin-password.txt`. Only the password is checked in local mode. A restart expires local sessions. Keep the server on loopback and use fictional personal details. Never publish the local database or password.

The local server creates `.demo/pg` on first use with the schema, ten listings and six portfolio examples. Only run one server on that directory at a time. To start over, stop it and move the entire .demo directory to a private backup location. The next run initializes a new database. Local schema changes require a fresh demo directory or manual migration.

## Workflows

### Homepage sections

- Open `/#why-us` for the four service benefits and `/#process` for the buyer and seller steps.
- Use **Testimonials** in the owner dashboard to manage `/#reviews`. Confirm the review is genuine, record permission to publish the text and any photo, then mark it published. When there are no eligible reviews, the website displays eight fictional examples labelled Demo. Publishing the first eligible review replaces all examples. The examples stay out of the database.
- Desktop reviews move in one row from four reviews and two rows from eight. Hover to stop a row or use the pause button for both. Phones and visitors who prefer reduced motion can swipe or use the arrows.

### Listings and enquiries

- Public visitors can filter by purpose, region, locality, property type, loan assistance and price in rupees. Buy includes resale inventory. Save by heart, then compare up to three saved listings in the same browser. Rent figures are monthly. Maps use OpenStreetMap tiles and approximate demo pins.
- Enquiries and visit requests enter Leads. Assign the Site Visit Scheduled stage with a time in IST to confirm a slot in Site visits. Edit the visit there to track completion. Use Loan enquiries for the separate financing pipeline.
- Open Review queue, inspect a submission and choose Prepare listing. Check the description and images for personal information. Save as Draft first. The listing form copies selected property fields and photos. It excludes the seller's name, contact fields and internal notes. Publish in Properties after checking evidence and permissions. Set Available and Published, then optionally Featured. Clear Published before archiving or returning to Draft. Uploaded listing images live in public storage even for drafts. Keep unreviewed files in the private queue.
- For verified sales within SV Botanica or Hyde Park, use Completed deals and select the layout. Enter one sold plot number per record. Add an area, completion month or public summary if known, then publish. The first published non-demo sale replaces the illustrative example for that layout. A visitor can open the full plan and ask about a different plot. Check Leads for the layout and requested number.
- Add any other completed deal separately. Link its property, record a month and public summary, then publish. Leave the price blank to hide it. Publishing a testimonial requires a genuine review and publication consent. Settings and published records are public. Never place private notes, identity or financial documents in those fields.
- Record the booking advance once on the transaction. Enter subsequent payments in Payments. Received sale instalments reduce the balance. Received commission counts toward service revenue. Owned resale profit deducts acquisition, development and selling expenses from the sale. Enter these costs once on the transaction. Expense payment entries document cash flow and do not deduct them again. The application does not process payments, approve loans or transfer ownership.
- No outgoing notifications are sent. The owner checks the dashboard. The business mobile and WhatsApp fields accept Indian numbers with an optional +91 prefix. Call uses the primary mobile, then the alternate. If no eligible number is configured for the chosen action, the site opens a callback form.
- Edit the office details and social links in Settings. Enter the full Instagram profile URL, including https://www.instagram.com/, to link directly to the account. Without a profile URL the Instagram link searches for the business name.

## Deploy on Vercel with Supabase

1. Use an empty dedicated Supabase project. In the SQL editor run [the migration](supabase/migrations/20261227142607_estate.sql) once as the project database owner. It creates the application tables, triggers, access policies and two Storage buckets. The production database starts with no listings. For an isolated staging database only, optionally run [the sample seed](supabase/seed.sql) once. [Remove demo content](supabase/remove-demo.sql) deletes flagged inventory, transactions and portfolio entries. It leaves enquiries and audit history intact. Back up before running cleanup.
2. Create the owner in Supabase Authentication. Disable public sign-ups if unnecessary. Replace the UUID in the following SQL with that user's Auth ID and run it in the SQL editor. No public route grants administrator access.

```sql
insert into public.profiles (id, is_admin)
values ('REPLACE_WITH_OWNER_AUTH_UUID'::uuid, true)
on conflict (id) do update set is_admin = true;
```

3. Import the repository into Vercel using Vite, Node 22, `npm ci`, `npm run build` and output `dist`. Deploy the whole project including `api/estate.mjs`. Serving dist alone omits the server. Configure the environment variables from [.env.example](.env.example) for the target deployment. Never add a VITE_ prefix to server keys.

| Variable | Value |
| --- | --- |
| SUPABASE_URL | Project API URL |
| SUPABASE_PUBLISHABLE_KEY | Project publishable key |
| SUPABASE_SECRET_KEY | Server secret key, used only in the function for intake, limits and storage |
| SITE_URL | Exact public HTTPS origin without a trailing slash. Requests from other origins are rejected. |
| RATE_SALT | Long random value unique to this deployment |

4. Run a staging deployment with its own exact origin and separate data. Verify the login at /admin with the real Auth account. Check anonymous reads, denied non-admin writes, signed review image previews, photo promotion, lead creation and the settings form. Run Supabase Security Advisor. The request limit is ten submissions and ten sign-in attempts per client address per ten minutes. Verify the hosting proxy supplies trusted IP headers. Review database backups, log retention and deletion procedures. Rotate credentials if disclosed.
5. In Settings enter real contact details, hours, social links and only documented credentials. Review public text in both languages, brokerage terms, loan wording, privacy practices and jurisdiction-specific notices with the owner and qualified local advisers. Verify image usage rights. Delete unused Storage objects separately after retention review. Removing a listing does not revoke previously shared public image URLs.
6. Add genuine listings with publishable photos. Rebuild after publishing, removing or updating listings to refresh static property HTML, social cards and the sitemap. The app refreshes data from the database at runtime. Demo-only pages, saved properties and the dashboard are excluded from indexing. Local builds discourage indexing globally.

The server verifies Supabase Auth users and their profiles. Owner queries use the user's token and database row policies. Public form inserts use the server key only after validation. Review photos use signed URLs that expire after 15 minutes. Refresh the dashboard to renew them. A deployment with incomplete server configuration fails closed.

## Tests

```powershell
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

Set CHROMIUM_PATH to an existing Chromium executable to skip the browser download. Browser tests use port 4277 and a new database under tmp. They never use hosted data. Database tests use PGlite, simulated Supabase roles and an Auth schema stub. They cannot validate a hosted Auth or Storage deployment.

## Project notes

[Design and information architecture](DESIGN.md) explains the visual system. Home, listings and owner tools live in src. Shared validation is in server/validation.mjs. The local database adapter is in server/demo.mjs. The homepage highlights services for South Hyderabad and Bharat Future City. Published, available plots appear first. Sample plots are labelled and the homepage hides them as soon as real plots are available. Add reasons to consider the property and sourced future-use details in Properties. SV Botanica and Hyde Park appear under Completed Deals as individual plot sales. Plans, summaries and galleries at /projects/sv-botanica and /projects/hyde-park use the supplied developer documents in public/projects. Their PDF downloads include the original developer contact details. Those numbers are separate from Ashtalakshmi's contact settings. The listed counts and areas describe the plans and do not represent current inventory. Hyde Park is marked “to be approved” on its source drawing. The consultant's own listings remain separate.

Update src/projects.ts for project descriptions. To regenerate previews from identical editions, install Poppler and run `node scripts/render-projects.mjs`. New editions may require adjusting the crop coordinates. Other property images are illustrative. The founder portrait is the supplied JPEG, framed by CSS.
