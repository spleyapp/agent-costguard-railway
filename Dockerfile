FROM node:22-alpine
WORKDIR /app
RUN addgroup -S guard && adduser -S guard -G guard
COPY package.json server.mjs ./
USER guard
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:${PORT:-8080}/health || exit 1
CMD ["node", "server.mjs"]
