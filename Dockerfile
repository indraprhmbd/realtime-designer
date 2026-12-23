# syntax=docker/dockerfile:1
# Build: docker compose up -d --build
FROM node:22-bookworm-slim
WORKDIR /app
COPY . /app
ENV HOST=0.0.0.0 JEV_KEY_FILE=/data/jev_key PORT=4330 DATA_DIR=/data
VOLUME /data
EXPOSE 4330
ENTRYPOINT ["sh", "/app/docker-entrypoint.sh"]
CMD ["node", "server.mjs"]
