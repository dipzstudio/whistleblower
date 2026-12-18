# Whistle Blower Association: website (frontend)

Static, bilingual (English / Bangla) website. Built with Next.js and exported to plain files, hosted on Cloudflare Pages.
The backend is a separate Cloudflare Worker (accounts, forms, donation pledges, AskMe chat) that stores data in Supabase.
The browser only ever talks to the Worker, never to the database.

    npm install
    npm run dev        # http://localhost:3000
    npm run build      # writes the static site to ./out

## Cloudflare Pages settings

| Setting | Value |
|---|---|
| Framework preset | None (or Next.js, static export) |
| Build command | `npm run build` |
| Build output directory | `out` |
| Node version | 22 (`.nvmrc`) |

Optional variable `NEXT_PUBLIC_API_URL` points the site at a different Worker (default: the live one).

## Where things are
- `app/(site)/[lang]/*`  Pages, each with its English and Bangla text.
- `app/(root)`           The bare `/` address, which redirects to `/en/` or `/bn/`.
- `components/`          Header, language box, AskMe chat, forms, custom dropdown.
- `lib/kb.ts`            The chat's written knowledge base.
- `lib/api.ts`           Client for the Worker.

## Draft status
Photos, figures, registration details and adoption steps are placeholders. Payments are not connected: donations are saved as draft pledges.
