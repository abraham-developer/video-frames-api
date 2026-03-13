# Stage de construcción
FROM node:20-alpine AS builder

# Instalar dependencias de construcción
RUN apk add --no-cache python3 make g++

# Crear directorio de trabajo
WORKDIR /app

# Copiar package files
COPY package*.json ./

# Instalar todas las dependencias (incluyendo devDependencies)
RUN npm ci

# Copiar código fuente
COPY . .

# Construir TypeScript
RUN npm run build

# Stage final de ejecución
FROM node:20-alpine

# Instalar ffmpeg
RUN apk add --no-cache ffmpeg

# Crear directorio de trabajo
WORKDIR /app

# Copiar solo las dependencias de producción
COPY package*.json ./
RUN npm ci --only=production

# Copiar los archivos compilados desde el stage builder
COPY --from=builder /app/dist ./dist

# Crear directorio temporal
RUN mkdir -p /tmp/video-frames

# Exponer puerto
EXPOSE 3000

# Configurar variables de entorno
ENV NODE_ENV=production
ENV PORT=3000

# Iniciar aplicación
CMD ["node", "dist/index.js"]
