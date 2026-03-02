FROM node:22-alpine

WORKDIR /app

# Install backend deps
COPY package*.json ./
RUN npm ci

# Install frontend deps
COPY web/package*.json ./web/
RUN cd web && npm ci

# Copy source
COPY . .

# Build: tsc (backend) + vite (frontend → dist/web/)
RUN npm run build

# Data directory for SQLite (mounted as a volume in Railway)
RUN mkdir -p /app/data

EXPOSE 3000

CMD ["node", "dist/index.js"]
