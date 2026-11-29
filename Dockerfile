FROM node:24-alpine
WORKDIR /app
COPY --chown=node:node package.json server.mjs voice.mjs ./
COPY --chown=node:node public ./public
RUN mkdir /data && chown node:node /data
ENV PORT=3000 DATA_DIR=/data
EXPOSE 3000
USER node
CMD ["node", "server.mjs"]
