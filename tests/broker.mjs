// Prawdziwy broker MQTT w pamięci, do testów.
import { createServer } from 'node:http';
import Aedes from 'aedes';
import { WebSocketServer, createWebSocketStream } from 'ws';

export async function startBroker(port) {
  const aedes = new Aedes();
  const http = createServer();
  const wss = new WebSocketServer({ server: http });
  wss.on('connection', (ws) => { const s = createWebSocketStream(ws); s.on('error', () => {}); aedes.handle(s); });
  await new Promise((ok) => http.listen(port, '127.0.0.1', ok));
  return {
    aedes,
    url: `ws://127.0.0.1:${http.address().port}`,
    dropAll: () => wss.clients.forEach((c) => c.terminate()),
    stop: () => { wss.clients.forEach((c) => c.terminate()); aedes.close(); http.close(); },
  };
}
