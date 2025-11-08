FROM node:18-alpine

# Toolchain para módulos nativos + compat de glibc
RUN apk add --no-cache python3 make g++ libc6-compat

WORKDIR /app

# Copia manifest y instala (sin dev)
COPY package*.json ./
# npm@10 sugiere --omit=dev en lugar de --only=production
RUN npm ci --omit=dev

# Copia el resto
COPY . .

# Recompila bcrypt para Alpine (musl)
RUN npm rebuild bcrypt --build-from-source

ENV NODE_ENV=production
EXPOSE 3000
CMD ["npm", "start"]
