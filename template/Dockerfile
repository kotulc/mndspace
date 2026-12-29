# The whole space as one container: the sites built in, the index beside them.
FROM node:24-alpine
RUN apk add --no-cache git
WORKDIR /space
COPY . .
RUN npm install --omit=dev --no-audit --no-fund && npm run mnd build

# What must outlive a new version is in /data: who joined, and the keys
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4200 MND_DATA=/data MND_RUN_AS=1000
VOLUME /data
EXPOSE 4200
HEALTHCHECK CMD wget -qO- http://127.0.0.1:$PORT/health || exit 1
CMD ["npm", "run", "-s", "mnd", "--", "start", "--built"]
