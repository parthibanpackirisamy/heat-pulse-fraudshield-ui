# ---------- Build stage ----------
FROM node:20-alpine AS build
WORKDIR /app

# Install dependencies first (better layer caching)
COPY package*.json ./
RUN npm install

# Copy source and build
COPY . .

# Backend URL is baked in at build time (Vite env var).
# Override with: docker build --build-arg VITE_BACKEND_URL=https://... 
ARG VITE_BACKEND_URL=""
ENV VITE_BACKEND_URL=$VITE_BACKEND_URL
RUN npm run build

# ---------- Runtime stage ----------
FROM nginx:1.27-alpine
# Cloud Run sends traffic to $PORT (default 8080); nginx is configured to listen on 8080.
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
COPY docker-entrypoint.sh /docker-entrypoint.d/99-fraudshield-config.sh
RUN sed -i 's/\r$//' /docker-entrypoint.d/99-fraudshield-config.sh \
    && chmod +x /docker-entrypoint.d/99-fraudshield-config.sh
EXPOSE 8080
# The base nginx image runs scripts in /docker-entrypoint.d/ before starting nginx,
# so our config generator runs automatically on container start.
CMD ["nginx", "-g", "daemon off;"]
