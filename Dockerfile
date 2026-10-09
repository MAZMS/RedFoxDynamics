# RedFoxDynamics — a static site served by nginx on Cloud Run (port 8080).
# Only the site's own files are copied, so package.json and repo files are not served.
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html /usr/share/nginx/html/
COPY css /usr/share/nginx/html/css
COPY js /usr/share/nginx/html/js
COPY assets /usr/share/nginx/html/assets
COPY greatlibrary /usr/share/nginx/html/greatlibrary
EXPOSE 8080
