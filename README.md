This project is a feature-based Next.js 16 boilerplate for Amora Studio. It uses
plain React components and Prisma 7; no shadcn UI package is included.

## Structure

- `src/features/*` — feature-owned pages, components, hooks, stores, types, and assets.
- `src/components` — shared UI components.
- `src/hooks` — reusable hooks.
- `src/store` — shared application store.
- `src/layouts` — shared and dashboard layouts.
- `src/lib/prisma.ts` — Prisma 7 client with the PostgreSQL adapter.
- `prisma/schema.prisma` — database models.

The current feature folders cover gallery, booking, inquiries, dashboard, and
album generation. Add a new feature under `src/features/<feature>` and expose
its page through `app/<route>/page.tsx`.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

Copy `.env.example` to `.env` and set `DATABASE_URL`, then generate the Prisma
client:

```bash
npm run prisma:generate
npx prisma migrate dev --name init
```

### Neon setup

1. Create a Neon project and database.
2. In Neon, open **Connect** and copy the pooled PostgreSQL connection string.
3. Create `.env` at the project root:

   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=verify-full"
   ```

4. Run:

   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   ```

5. Start the app with `npm run dev`.

Use the pooled connection string for the application. The Prisma migration command
uses the same `DATABASE_URL` through `prisma.config.ts`.

The direct `npx prisma migrate dev --name init` form is recommended because npm
may parse `--name` as an npm option when passed through `npm run`.

### Photographer login

Set these variables in `.env`:

```env
ADMIN_EMAIL="your-admin-email@example.com"
ADMIN_PASSWORD="a-long-random-password"
ADMIN_AUTH_SECRET="a-random-secret-for-signed-cookies"
```

Open `/admin/login` and sign in with those credentials. `/admin` is protected
by a signed HTTP-only cookie and the server layout verifies the session again.

### Client pricelist

Set `CANVA_PRICELIST_GRADUATION_URL` for Grads and
`CANVA_PRICELIST_INTIMATE_URL` for Intimate. Admin can unlock each inquiry from
`/admin` and the generated personal link automatically opens the Canva list
matching the inquiry category.

Use a public Canva **view** link and share it as "Anyone with the link can view".
Canva currently sends `X-Frame-Options: deny` and restrictive
`frame-ancestors`, so the pricelist page opens the public view in a new tab
instead of embedding it. This avoids a broken iframe while preserving the
tokenized client-specific link.

## Booking attachments

The booking form requires a down-payment amount and a proof file. The proof is
stored in Neon as binary data. The invoice PDF is generated in the browser and
downloaded automatically.

After submission, a warning dialog tells the client to attach the downloaded
invoice PDF and the proof of payment in WhatsApp. The `wa.me` URL can carry text
only, so the files must be attached manually in the chat.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
