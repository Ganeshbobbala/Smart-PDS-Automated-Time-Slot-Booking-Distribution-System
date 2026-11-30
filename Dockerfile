FROM node:22-alpine AS landing-builder

WORKDIR /app
COPY landing/package*.json ./landing/
RUN npm ci --prefix landing
COPY landing ./landing
RUN npm run build --prefix landing

FROM node:22-alpine

WORKDIR /app

COPY Backend/package*.json ./Backend/
RUN npm ci --prefix Backend --omit=dev && npm cache clean --force

COPY Backend ./Backend
COPY Frontend ./Frontend
COPY --from=landing-builder /app/landing/dist ./landing/dist

ENV NODE_ENV=production
ENV PORT=5000

RUN chown -R node:node /app
USER node

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://127.0.0.1:5000/health || exit 1

CMD ["node", "Backend/server.js"]
