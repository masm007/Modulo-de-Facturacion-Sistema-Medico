# Frontend React + Vite Dockerfile - Instalación limpia
FROM node:18-alpine

WORKDIR /app

# Instalar dependencias del sistema
RUN apk add --no-cache python3 make g++ git

# Copiar solo package.json primero
COPY package.json ./

# Limpiar caché de npm e instalar
RUN npm cache clean --force
RUN rm -rf node_modules package-lock.json
RUN npm install --legacy-peer-deps --verbose

# Copiar el resto del código
COPY . .

# Limpiar cualquier caché de Vite anterior
RUN rm -rf .vite node_modules/.vite

# Variables de entorno
ENV VITE_API_URL=http://localhost/api
ENV REACT_APP_API_URL=http://localhost/api
ENV NODE_OPTIONS="--max-old-space-size=4096"

# Exponer puerto
EXPOSE 3000

# Comando con force para limpiar caché
CMD ["sh", "-c", "rm -rf node_modules/.vite && npm run dev -- --host 0.0.0.0 --port 3000 --force"]