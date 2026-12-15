FROM node:22-alpine
WORKDIR /app
ARG APP_VERSION=development
ENV APP_VERSION=$APP_VERSION
COPY package.json ./
COPY src ./src
EXPOSE 3000
HEALTHCHECK --interval=5s --timeout=3s --start-period=10s --retries=3 CMD node -e "fetch('http://127.0.0.1:3000/health/ready').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "src/server.js"]
