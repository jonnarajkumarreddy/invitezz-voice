const { createServer } = require('node:http');
const { join } = require('node:path');

const app = import('./server.mjs').then(({ handleRequest, openStore }) => {
  const store = openStore(process.env.DATA_DIR || join(__dirname, 'data'));
  return (req, res) => handleRequest(req, res, store);
});
app.catch(error => console.error('INVITEZZ could not start:', error.message));

const server = createServer((req, res) => {
  app.then(handler => handler(req, res)).catch(() => {
    if (res.headersSent) return res.destroy();
    res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('INVITEZZ Voice is temporarily unavailable.');
  });
});

if (typeof PhusionPassenger === 'undefined') server.listen(Number(process.env.PORT || 3000));
else server.listen();
