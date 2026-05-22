FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

# Install only production deps
COPY package*.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist

# Cloud Run: expose as an HTTP service wrapping the CLI
# If you want a REST API instead of CLI, swap CMD below
EXPOSE 8080
ENV PORT=8080

# For Cloud Run deployment as a web service, use the HTTP wrapper
CMD ["node", "dist/server.js"]
