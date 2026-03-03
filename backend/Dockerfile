# Stage 1: Build
FROM node:21-alpine AS backend-builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .

# Stage 2: Production
FROM node:21-slim AS production
WORKDIR /app
COPY --from=backend-builder /app .
COPY .env.docker .env
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=10s --retries=3 \
  CMD wget -qO- http://localhost:8080/health || exit 1
CMD ["npm", "start"]
