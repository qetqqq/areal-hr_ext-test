FROM node:22-alpine AS build
WORKDIR /srv/app
COPY app/package*.json ./
RUN npm install
COPY app/ ./
RUN npm run build

FROM nginx:1.27-alpine
COPY --from=build /srv/app/dist /usr/share/nginx/html
COPY containers/app/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
