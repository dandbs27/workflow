# Reproducible single-container build for the course/demo deployment.
FROM node:22-alpine
WORKDIR /app
ENV NITRO_HOST=0.0.0.0 NITRO_PORT=3000
COPY package.json ./
RUN npm install --include=dev --no-audit --no-fund
COPY . .
RUN npm run build
ENV NODE_ENV=production
EXPOSE 3000
CMD ["sh", "-c", "node server/db/migrate.mjs && if [ \"$SEED_DEMO_DATA\" = \"true\" ]; then node server/db/seed.mjs; fi && node .output/server/index.mjs"]
