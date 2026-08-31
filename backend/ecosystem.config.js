// PM2 process definitions for production. Deploy with:
//   npm run build
//   pm2 start ecosystem.config.js
module.exports = {
  apps: [
    {
      name: "financcfy-api",
      script: "node_modules/next/dist/bin/next",
      args: "start --port 4000",
      instances: 1,
      exec_mode: "fork",
      env: { NODE_ENV: "production" },
    },
    {
      name: "financcfy-socket",
      script: "src/socket-server.ts",
      interpreter: "node_modules/.bin/tsx",
      instances: 1,
      env: { NODE_ENV: "production" },
    },
    {
      name: "financcfy-worker",
      script: "src/lib/queue/worker.ts",
      interpreter: "node_modules/.bin/tsx",
      instances: 1,
      env: { NODE_ENV: "production" },
    },
  ],
};
