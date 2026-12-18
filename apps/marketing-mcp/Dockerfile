FROM oven/bun:1 AS build
WORKDIR /usr/src/app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

FROM oven/bun:1-slim AS release
WORKDIR /usr/src/app
ENV NODE_ENV=production
COPY --from=build /usr/src/app/.output .output
# Migrations run on boot; the repository reads them from ./drizzle.
COPY --from=build /usr/src/app/drizzle drizzle

USER bun
EXPOSE 8809
ENTRYPOINT [ "bun", "run", ".output/server/index.mjs" ]
