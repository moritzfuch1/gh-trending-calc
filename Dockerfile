FROM oven/bun:1-alpine
WORKDIR /app
COPY packages/cli-ts /app
ENTRYPOINT ["bun", "run", "/app/src/cli.ts"]
