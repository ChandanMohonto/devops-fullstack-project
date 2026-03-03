# Stage 1: Build
FROM node:21-alpine AS frontend-builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

# Stage 2: Production
FROM node:21-slim AS production
WORKDIR /app
COPY --from=frontend-builder /app .
COPY .env.docker .env.local
EXPOSE 5173
HEALTHCHECK --interval=30s --timeout=10s --retries=3 \
  CMD wget -qO- http://localhost:5173/ || exit 1
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]
