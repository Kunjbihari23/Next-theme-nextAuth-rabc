# Admin Boilerplate — Licence Management (Admin)

Production-ready admin panel boilerplate for managing school registrations and licence approvals.

## Key Features

- User authentication (login, forgot/reset password)
- Licence request review and approval workflows
- Role-aware UI and access controls
- Server-side rendering with Next.js App Router

## Tech stack

- Next.js (App Router)
- React + TypeScript
- Tailwind CSS
- React Hook Form + Zod (validation)
- TanStack Query (data fetching)
- Zustand (lightweight state)

## Getting started (local)

Prerequisites:

- Node.js 18+ or supported LTS
- npm or yarn

Installation:

```bash
npm install
```

Copy environment variables and start dev server:

```bash
cp .env.example .env.local
# then edit .env.local and set NEXT_PUBLIC_API_BASE_URL
npm run dev
```

Open http://localhost:3000

Recommended env variables (add to `.env.local`):

```env
NEXT_PUBLIC_API_BASE_URL=https://api.example.com
# NODE_ENV=development|production (set by hosting)
```

## Scripts

- `npm run dev` — Runs the app in development mode
- `npm run build` — Builds the app for production
- `npm run start` — Runs the production build
- `npm run lint` — Lint the codebase
- `npm run type-check` — Run TypeScript checks
- `npm run test` — Unit tests
- `npm run e2e` — End-to-end tests

## Deployment

This project is optimized for platforms like Vercel. For a production deployment:

1. Set the environment variables in your hosting dashboard (e.g., `NEXT_PUBLIC_API_BASE_URL`).
2. Set the Node version to match local (Node 18+ recommended).
3. Configure build command: `npm run build` and output: `npm run start` (or use Vercel defaults).

Optional Docker (example):

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm","run","start"]
```

## Testing

- Unit tests: `npm run test`
- E2E tests: `npm run e2e`

CI: Add GitHub Actions or other CI to run `npm run lint`, `npm run type-check`, and tests on PRs.

## Project structure (important folders)

```
src/
├── app/                    # Next.js routes (App Router)
├── components/             # UI components (grouped by domain)
│   ├── auth/               # Login, forgot/reset password, layouts
│   ├── dashboard/          # Dashboard pages and widgets
│   ├── layout/             # Header, sidebar, main layout
│   └── ui/                 # Reusable primitives (button, input, table)
├── service/                # API hooks and data access
├── store/                  # Client state (Zustand)
├── utils/                  # Helpers, constants, validators
└── types/                  # Shared TypeScript types
```

## Routes (common)

- `/login` — Admin sign in
- `/forgot-password` — Request password reset
- `/reset-password` — Set new password from email link
- `/` — Dashboard
- `/licence` — Licence management
- `/settings` — Settings / change password

## Security & Best Practices

- Do not commit secrets; use environment variables.
- Use HTTPS for API endpoints in production.
- Apply role-based access checks on server APIs as well as UI.

## Contributing

Contributions are welcome. Suggested workflow:

1. Fork the repo and create a feature branch.
2. Run `npm install` and add tests for new functionality.
3. Open a PR describing the change and link any related issues.

Please follow existing code style and run linters before submitting.

## Maintainers / Contact

Maintainers: Project maintainers

For support or questions, open an issue or contact the project owner.

## License

This project contains internal licensing information. Add your license here.
