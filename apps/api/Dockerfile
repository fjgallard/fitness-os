FROM node:22-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080

RUN corepack enable

COPY dist/apps/api/package.json ./package.json
RUN pnpm install --prod --no-frozen-lockfile

COPY dist/apps/api ./

USER node

EXPOSE 8080

CMD ["node", "main.js"]
