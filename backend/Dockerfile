# Use a highly minimal, lightweight verified Node.js container base
FROM node:18-alpine

# Enforce secure production environments
ENV NODE_ENV=production

WORKDIR /usr/src/app

# Copy dependency mappings first to optimize image layer cache
COPY package*.json ./

# Only install mandatory production components
RUN npm ci --only=production

# Pull in all backend source directories and configs (including src/)
COPY . .

# CRITICAL STEP: Drop root superuser privileges. Use the limited 'node' profile.
USER node

EXPOSE 5000

# Runs your server safely inside the src/ folder via ts-node
CMD ["npx", "ts-node", "src/server.ts"]