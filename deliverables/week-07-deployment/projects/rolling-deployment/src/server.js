import { createApp } from './app.js';

const { server, beginDrain } = createApp({ version: process.env.APP_VERSION ?? 'development' });
const port = Number(process.env.PORT ?? 3000);
server.listen(port, '0.0.0.0', () => console.log(`Listening on ${port}`));

let stopping = false;
function shutdown() {
  if (stopping) return;
  stopping = true;
  beginDrain();
  const deadline = setTimeout(() => {
    server.closeAllConnections();
    process.exitCode = 1;
  }, 10000);
  deadline.unref();
  server.close(() => clearTimeout(deadline));
  server.closeIdleConnections();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
