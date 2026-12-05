# Redfox Dynamics marketing site.
# Stage 1 builds the Next.js static export into /app/out; stage 2 serves it with nginx on
# port 8080, which is what Cloud Run sends traffic to.

FROM node:24-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/out /usr/share/nginx/html
EXPOSE 8080
