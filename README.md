<p align="center">
  <img src="public/images/logo.png" alt="BonLink logo" width="88" />
</p>

<h1 align="center">BonLink — URL Shortener Frontend</h1>

<p align="center">
  A fast, bilingual web app for turning long URLs into short, shareable links with QR codes.
</p>

---

## Features

- **Shorten any link** — paste a long URL and receive a short link in seconds.
- **Custom aliases** — optionally choose your own slug (minimum 5 characters); leave it empty for a random one.
- **QR codes** — preview the generated QR code and download it as a PNG.
- **One-click copy** — copy the short URL to the clipboard with inline confirmation.
- **Bot protection** — Cloudflare Turnstile verification before each submission, with theme and language awareness.
- **English & Vietnamese** — cookie-based localization with no URL prefix; the selected locale is also sent to the backend via `Accept-Language`.
- **Light / dark / system theme** — powered by `next-themes`.
- **Localized validation & errors** — Zod + React Hook Form validation, inline field errors, server error alerts, and toast notifications.
- **Responsive, accessible UI** — keyboard-friendly controls, ARIA labels, and a mobile-first layout.

## Tech Stack

| Area                 | Technology                                   |
| -------------------- | -------------------------------------------- |
| Framework            | Next.js 16 (App Router), React 19            |
| Language             | TypeScript                                   |
| Styling              | Tailwind CSS 4, `tw-animate-css`             |
| UI components        | shadcn/ui (Base UI primitives), Lucide icons |
| Forms & validation   | React Hook Form, Zod, `@hookform/resolvers`  |
| Data fetching        | TanStack React Query, Axios                  |
| Internationalization | `next-intl` (English, Vietnamese)            |
| Theming              | `next-themes`                                |
| Bot protection       | `@marsidev/react-turnstile`                  |
| Tooling              | pnpm 10, ESLint 9, `eslint-config-next`      |

## Getting Started

### Prerequisites

- Node.js 22+
- pnpm 10 (`corepack enable` will use the version pinned in `package.json`)

### Installation

```bash
git clone https://github.com/SBPhungNguyen1/url-shortener-fe-v1.git
cd url-shortener-fe-v1
pnpm install
```

Create a local environment file:

```bash
cp .env.example .env.local
```

Set `NEXT_PUBLIC_API_URL` to your running backend, then start the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

All variables are browser-visible (`NEXT_PUBLIC_*`). Never put secrets in them.

| Variable                         | Required    | Description                                                                                                              |
| -------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_API_URL`            | Yes         | Base URL of the backend API, e.g. `http://localhost:3001`. Also displayed as the short-link domain in the alias input.   |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Recommended | Cloudflare Turnstile site key used by the security widget. If empty, the app falls back to Cloudflare's public test key. |

## Project Structure

```text
app/                      App Router entry: layout, home page, global styles
api/
  axios-client.ts         Axios instance, locale header, error normalization
  query-client.ts         Shared React Query client
  end-points/urls.api.ts  URL-related API calls
components/
  forms/shorten-form.tsx  Main shortening form and result view
  layout/                 Header and footer
  providers/              Theme, React Query, and next-intl providers
  ui/                     shadcn/ui-based primitives (button, card, input, toast…)
hooks/use-url.ts          React Query mutation for creating short URLs
i18n/request.ts           Cookie-based locale and message loading
messages/                 English and Vietnamese translation files
types/                    URL payload, response, and shared API types
lib/                      Error class and utilities
public/images/logo.png    Brand logo
.github/workflows/ci.yml  Lint, type-check, and build pipeline
```

## Available Scripts

| Command      | Description                                  |
| ------------ | -------------------------------------------- |
| `pnpm dev`   | Start the development server with Turbopack. |
| `pnpm build` | Create a production build.                   |
| `pnpm start` | Serve the production build.                  |
| `pnpm lint`  | Run ESLint.                                  |

## Backend Integration

The frontend expects a JSON API at `NEXT_PUBLIC_API_URL`.

**Create a short URL**

```http
POST /api/urls
Content-Type: application/json
Accept-Language: en | vi

{
  "url": "https://example.com/a/long/path",
  "alias": "my-link",
  "turnstileToken": "<token>"
}
```

`alias` is optional. Successful responses are consumed as:

```json
{
  "code": 200,
  "message": "OK",
  "data": {
    "shorten_url": "https://bon.link/my-link",
    "url": "https://example.com/a/long/path",
    "qr_image": "https://..."
  }
}
```

- The `shorten_url` is shown and copied directly; `qr_image` is previewed and downloaded.
- Axios adds an `Accept-Language` header derived from the `locale` cookie so backend messages match the UI language.
- The response interceptor normalizes failures into an `ApiError`; the form displays backend messages when available and falls back to translated generic messages. Network and timeout failures are also surfaced via a toast.
- Requests time out after 30 seconds.

## Deployment

The repository ships with a CI workflow that installs dependencies with pnpm, runs ESLint, type-checks with `tsc --noEmit`, and builds the app with `pnpm build` on every push.

There is no platform-specific deployment configuration, so you can deploy the project to any Node.js host capable of running Next.js:

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

Set both `NEXT_PUBLIC_*` variables in your hosting environment before building.

## Screenshots

### Light Mode

![alt text](screenshots/image.png)

### Dark Mode

![alt text](screenshots/image-1.png)

## Related Repositories

| Repository                                                                | Description             |
| ------------------------------------------------------------------------- | ----------------------- |
| [BonLink Frontend](https://github.com/SBPhungNguyen1/url-shortener-fe-v1) | Next.js web application |
| [BonLink Backend](https://github.com/SBPhungNguyen1/url-shortener-be-v1)  | NestJS REST API         |

---

<p align="center"><em>Short links, long reach — made with care by BonKP.</em></p>
