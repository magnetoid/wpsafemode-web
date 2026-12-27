FROM node:22-bookworm-slim
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 PGDATABASE=wpsafemode
RUN apt-get update && apt-get install -y --no-install-recommends python3 ca-certificates && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY src ./src
COPY scripts/sanitize.py ./scripts/sanitize.py
COPY tsconfig.json next.config.mjs payload-types.ts ./
RUN export PAYLOAD_SECRET=$(node -p 'require("crypto").randomBytes(32).toString("hex")') && npx --no-install next build --webpack && chown -R node:node .next
ENV NODE_ENV=production
USER node
CMD ["node","node_modules/next/dist/bin/next","start","-H","0.0.0.0"]