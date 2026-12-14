FROM node:22-alpine AS build
WORKDIR /srv/api
COPY api/package*.json ./
RUN npm install
COPY api/ ./
RUN npm run build

FROM node:22-alpine
WORKDIR /srv/api
ENV NODE_ENV=production
COPY --from=build /srv/api ./
EXPOSE 3000
CMD ["sh", "-c", "DATABASE_URL=postgres://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME} npm run migration:up && npm start"]
