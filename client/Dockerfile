
# Stage 1: Build React application
FROM node:18.20.0-alpine AS build

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Inject Vite build-time environment variable
# Default "/api" = same origin, proxied to the backend by nginx.conf
ARG VITE_API_BASE_URL=/api
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

# Build React application
RUN npm run build

# Stage 2: Serve using Nginx
FROM nginx:alpine

# Nginx config: SPA fallback + /api reverse proxy to the backend
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy production build to Nginx
COPY --from=build /app/dist /usr/share/nginx/html

# Expose Nginx port
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
