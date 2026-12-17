FROM oven/bun:1 AS base
WORKDIR /usr/src/app

FROM base AS install
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production

FROM base AS release
ENV NODE_ENV=production
COPY --from=install /usr/src/app/node_modules node_modules
COPY package.json tsconfig.json ./
COPY src ./src

USER bun
EXPOSE 8809
ENTRYPOINT [ "bun", "run", "src/index.ts" ]
