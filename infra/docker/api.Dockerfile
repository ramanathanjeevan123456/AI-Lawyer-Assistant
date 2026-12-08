FROM node:22-alpine
WORKDIR /app
COPY package.json tsconfig.base.json ./
COPY packages/shared-contracts/package.json packages/shared-contracts/
COPY apps/api/package.json apps/api/
RUN npm install --workspace=packages/shared-contracts --workspace=apps/api
COPY packages/shared-contracts packages/shared-contracts
COPY apps/api apps/api
RUN npm --workspace=packages/shared-contracts run build && npm --workspace=apps/api run build
EXPOSE 4000
CMD ["node", "apps/api/dist/server.js"]
