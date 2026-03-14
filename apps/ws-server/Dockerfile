FROM node:20-alpine AS builder

WORKDIR /app

# Install pnpm
RUN corepack enable && corepack prepare pnpm@9.1.0 --activate

# Copy workspace manifests
COPY pnpm-workspace.yaml ./
COPY package.json ./
COPY turbo.json ./
COPY tsconfig.base.json ./
COPY packages/types ./packages/types
COPY packages/game-logic ./packages/game-logic
COPY apps/ws-server ./apps/ws-server

# Install dependencies
RUN pnpm install --frozen-lockfile

# Build
RUN pnpm --filter @arcade-hub/ws-server build

# Production stage
FROM node:20-alpine AS runner

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@9.1.0 --activate

COPY --from=builder /app/pnpm-workspace.yaml ./
COPY --from=builder /app/package.json ./
COPY --from=builder /app/packages/types ./packages/types
COPY --from=builder /app/packages/game-logic ./packages/game-logic
COPY --from=builder /app/apps/ws-server ./apps/ws-server

RUN pnpm install --prod --frozen-lockfile

ENV NODE_ENV=production
EXPOSE 3001

CMD ["node", "apps/ws-server/dist/index.js"]
