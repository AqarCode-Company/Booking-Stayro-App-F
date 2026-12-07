<div align="center">

# ستيرو | Stayro — Saudi Stays Booking Platform

### لكل إقامة هناك قصة · Every Stay Has a Story

[![License: Ministry of Tourism](https://img.shields.io/badge/License-Ministry%20of%20Tourism%2073104535-FF5B2E?style=for-the-badge)](https://stayro.com)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![pnpm](https://img.shields.io/badge/pnpm-12-F69220?style=for-the-badge&logo=pnpm&logoColor=white)](https://pnpm.io)

**[Official Reference: stayro.com](https://stayro.com)**

</div>

---

## 🇸🇦 Overview

**Stayro (ستيرو)** is a bilingual **Arabic (RTL default) / English (LTR)** luxury stays and accommodation booking platform tailored for the Kingdom of Saudi Arabia. Officially licensed by the **Ministry of Tourism (License No. 73104535)**, Stayro empowers travelers to discover, filter, and book premium hotels, serviced apartments, desert escapes, and chalets across Saudi destinations with transparent SAR pricing, authentic Saudi hospitality, and live simulated instant booking confirmations.

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript 6**, and **Tailwind CSS**, the application delivers exceptional performance, fluid motion design, and cultural alignment. The repository is a pnpm workspace: the guest site in `apps/web`, an **Express 5 + Drizzle** API in `apps/api` on Supabase Postgres, and shared contracts in `packages/shared`.

---

## 🏛️ Architecture & Workspace Structure

```text
.
├── apps/
│   ├── web/                      # Next.js 16 guest site (App Router, Turbopack, React 19)
│   │   ├── public/               # Images, icons and brand assets
│   │   └── src/
│   │       ├── app/              # Routes: /, /hotels, /hotels/[slug], /about, /support, /privacy, /terms
│   │       ├── components/       # home/, hotels/, layout/, pages/, shared/, ui/
│   │       ├── config/           # Brand, contacts and licence data
│   │       ├── data/             # cities.ts, hotels.ts (demo catalog mirrored by the API seed)
│   │       ├── i18n/             # LanguageProvider + ar/en dictionaries
│   │       └── lib/              # supabase/ (auth, storage URLs), api/ (Express client), booking helpers
│   └── api/                      # Express 5 API (TypeScript, ESM, Drizzle ORM, Supabase Auth)
│       ├── drizzle/              # SQL migrations: tables, overlap guard, RLS policies
│       ├── src/
│       │   ├── config/           # env, logger, database
│       │   ├── db/               # schema, catalog seed
│       │   ├── lib/              # pricing, dates, references, Supabase Auth + JWT verification
│       │   ├── middleware/       # validate, authenticate, rate limit, error handler
│       │   └── modules/          # health, hotels, bookings, auth
│       └── tests/                # vitest + supertest: unit, integration, overlap proof
├── packages/
│   └── shared/                   # Contract types and constants shared by the API and its clients
├── docs/                         # Architecture, security, performance, style and changelog guides
├── pnpm-workspace.yaml           # Workspace definition (apps/*, packages/*)
├── tsconfig.base.json            # Shared compiler options for the Node packages
├── eslint.config.mjs             # ESLint 9 flat config for apps/api and packages/shared
├── vercel.json                   # Deploys apps/web (rootDirectory) with the pnpm workspace
└── README.md
```

---

## ✨ Key Features & Capabilities

| Capability | Description |
| :--- | :--- |
| **Authentic First Splash** | Cloned stroke-drawing vector animation of the Stayro house-S mark from `stayro.com`, with radial glow, brand typography, and smooth unmount. |
| **Arrow-Free Sleek Scrollbar** | Custom 7px scrollbar with all stepper arrow buttons (`::-webkit-scrollbar-button`) completely hidden, seamless dark/light theme transitions. |
| **Bilingual RTL / LTR** | Native Arabic-first (RTL) experience with instantaneous toggle to English (LTR), persistent locale storage, and Tajawal typography. |
| **Spring Micro-Interactions** | Tactile tactile micro-interactions on theme and translation switches with spring physics via `motion/react`. |
| **Fast Responsive Header** | Hardware-accelerated header with 150ms collapse/expand transition from full-width to floating glass pill. |
| **Left-Side Scroll-To-Top** | Floating action button anchored to bottom-left with scroll threshold activation and spring entrance. |
| **Search & Discovery** | Reusable popover calendar date pickers, destination selection, guest counts, and dynamic sorting by price, rating, and recommendations. |
| **Hotel Detail & Booking** | Gallery views, amenity checklists, sticky reservation card with 15% VAT calculation and instant demo confirmation (`STY-XXXXXX`). |
| **Official Compliance** | Verified Ministry of Tourism License badge (**73104535**), real support phones, emails, and verified social links (`@StayroApp`). |

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** `>= 20.9.0`
- **pnpm** `12.x` (`npm install -g pnpm`)

### Installation & Development

```bash
# Clone the repository
git clone https://github.com/AqarCode-Company/Booking-Stayro-App-F.git
cd Booking-Stayro-App-F

# Install every workspace from the root lockfile
pnpm install

# Optional: point the site at Supabase (publishable values only)
cp apps/web/.env.example apps/web/.env.local

# Optional: configure the API (Supabase project URL/keys + Postgres connection string)
cp apps/api/.env.example apps/api/.env

# Guest site with Turbopack
pnpm dev

# API on http://localhost:4000, in a second terminal
pnpm dev:api
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🛠️ CLI Commands

Every command runs from the repository root and fans out to the workspaces.

| Command | Scope | Description |
| :--- | :--- | :--- |
| `pnpm dev` | `apps/web` | Next.js dev server with Turbopack (port 3000) |
| `pnpm dev:api` | `apps/api` | Express dev server with `tsx watch` (port 4000) |
| `pnpm build` | every workspace | Builds the site, the API and the shared contracts |
| `pnpm lint` | every workspace | ESLint 9 |
| `pnpm typecheck` | every workspace | `tsc --noEmit` |
| `pnpm test` | every workspace | vitest + supertest (database tests skip without `DATABASE_URL`) |
| `pnpm db:generate` | `apps/api` | Generates a Drizzle SQL migration from the schema |
| `pnpm db:migrate` | `apps/api` | Applies pending migrations to `DATABASE_URL` |
| `pnpm db:seed` | `apps/api` | Seeds hotels, rooms and rate plans from the site's demo catalog |

---

## 🌐 Official Contacts & Social Channels

* **Licensing:** Ministry of Tourism License No. `73104535`
* **Phones:** [+966 55 123 4471](tel:+966551234471) · [+966 546 546 480](tel:+966546546480)
* **Emails:** [Rakan@stayro.com](mailto:Rakan@stayro.com) · [Abdulrahman@stayro.com](mailto:Abdulrahman@stayro.com)
* **Instagram:** [@StayroApp](https://www.instagram.com/stayroapp/)
* **TikTok:** [@StayroApp](https://www.tiktok.com/@StayroApp)
* **X (Twitter):** [@StayroApp](https://x.com/StayroApp)
* **App Store:** [Stayro Business on App Store](https://apps.apple.com/sa/app/stayro-business/id6740650889)

---

## 📄 License & Intellectual Property

© 2026 **Stayro (ستيرو)**. All rights reserved. Platform licensed under the Ministry of Tourism, Kingdom of Saudi Arabia.
