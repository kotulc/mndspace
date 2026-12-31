# The whole space as one container: the sites built in, the index beside them.
FROM node:24-alpine AS build
RUN apk add --no-cache git
WORKDIR /space
# The pages hold their public address: give it as MND_URL, here and when it runs. A host that has a name of its own for it may be
# listed too; one that is not there is empty, and changes nothing
ARG MND_URL
ARG RENDER_EXTERNAL_URL
COPY . .
RUN npm install --omit=dev --no-audit --no-fund && npm run mnd build && rm -rf .mnd/engine .mnd/work

# What serves it needs only the built sites and the index, not what built them
FROM node:24-alpine
WORKDIR /space
COPY --from=build /space ./
# What must outlive a new version is in /data: who joined, and the keys
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4200 MND_DATA=/data MND_RUN_AS=1000
VOLUME /data
EXPOSE 4200
HEALTHCHECK CMD wget -qO- http://127.0.0.1:$PORT/health || exit 1
CMD ["node", "node_modules/mndspace/bin/mnd.mjs", "start", "--built"]
