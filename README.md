### Project Links:

- Web: https://web.sentinalmoney.opengig.work
- API: https://api.sentinalmoney.opengig.work

---

## Getting Started

This project uses **Turbo** for monorepo management and **pnpm** as the package manager.

### Prerequisites

- Node.js >= 18
- pnpm 10.x

### Installation

```bash
pnpm install
```

---

## Development Commands

### Run Both Server & Web (Recommended)

```bash
pnpm dev
```

This runs both the NestJS server and Next.js web app concurrently using Turbo.

### Run Server Only

```bash
pnpm --filter server dev
```

### Run Web Only

```bash
pnpm --filter web dev
```

---

## Database Commands (Prisma)

### Generate Prisma Client

```bash
pnpm db:generate
```

### Run Migrations (Development)

```bash
pnpm db:migrate
```

### Deploy Migrations (Production)

```bash
pnpm db:deploy
```

### Open Prisma Studio

```bash
pnpm db:studio
```

---

## Testing

### Run Unit Tests

```bash
pnpm test:unit
```

---

## Other Useful Commands

### Build All Apps

```bash
pnpm build
```

### Lint All Apps

```bash
pnpm lint
```

### Type Check All Apps

```bash
pnpm typecheck
```

### Format Code

```bash
# Check formatting
pnpm format:check

# Fix formatting
pnpm format:fix
```
