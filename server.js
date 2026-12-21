// Servidor de Beta Rally: sirve el juego y conecta hasta siete jugadores por WebSocket.
// No usa dependencias: solo módulos que trae Node.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const PUB = path.join(__dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
const MAX_MSG = 16 * 1024;

const server = http.createServer((req, res) => {
  let url = req.url.split('?')[0];
  if (url === '/healthz') { res.writeHead(200, { 'Content-Type': 'text/plain' }); res.end('ok'); return; }
  try { url = decodeURIComponent(url); } catch { res.writeHead(400); res.end(); return; }
  if (url === '/') url = '/index.html';
  const file = path.normalize(path.join(PUB, url));
  if (!file.startsWith(PUB + path.sep)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('No encontrado'); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
});

/* ---------- WebSocket mínimo (RFC 6455) ---------- */
const conns = new Set();
class Conn {
  constructor(sock) {
    this.sock = sock; this.buf = Buffer.alloc(0); this.alive = true; this.room = null; this.idx = -1; this.char = 'beta'; this.closed = false;
    sock.setNoDelay(true);
    sock.on('data', d => this.onData(d));
    sock.on('close', () => this.close());
    sock.on('error', () => this.close());
    conns.add(this);
  }
  onData(d) {
    this.buf = Buffer.concat([this.buf, d]);
    for (;;) {
      const b = this.buf;
      if (b.length < 2) return;
      const op = b[0] & 15, masked = (b[1] & 128) !== 0;
      let len = b[1] & 127, off = 2;
      if (len === 126) { if (b.length < 4) return; len = b.readUInt16BE(2); off = 4; }
      else if (len === 127) { if (b.length < 10) return; len = Number(b.readBigUInt64BE(2)); off = 10; }
      if (len > MAX_MSG || !masked) { this.end(); return; }
      if (b.length < off + 4 + len) return;
      const mask = b.subarray(off, off + 4), pay = Buffer.from(b.subarray(off + 4, off + 4 + len));
      for (let i = 0; i < pay.length; i++) pay[i] ^= mask[i & 3];
      this.buf = b.subarray(off + 4 + len);
      if (op === 8) { this.end(); return; }
      if (op === 9) { this.frame(10, pay); continue; }
      if (op === 10) { this.alive = true; continue; }
      if (op === 1) this.onText(pay.toString('utf8'));
    }
  }
  frame(op, pay) {
    if (this.sock.destroyed) return;
    const n = pay.length;
    let h;
    if (n < 126) h = Buffer.from([128 | op, n]);
    else if (n < 65536) { h = Buffer.alloc(4); h[0] = 128 | op; h[1] = 126; h.writeUInt16BE(n, 2); }
    else { h = Buffer.alloc(10); h[0] = 128 | op; h[1] = 127; h.writeBigUInt64BE(BigInt(n), 2); }
    this.sock.write(Buffer.concat([h, pay]));
  }
  sendRaw(text) { this.frame(1, Buffer.from(text, 'utf8')); }
  send(obj) { this.sendRaw(JSON.stringify(obj)); }
  end() { try { this.frame(8, Buffer.alloc(0)); } catch {} this.sock.end(); this.close(); }
  close() { if (this.closed) return; this.closed = true; conns.delete(this); leave(this); }
  onText(text) {
    let m; try { m = JSON.parse(text); } catch { return; }
    if (!m || typeof m.t !== 'string') return;
    if (m.t === 'create') return create(this, m);
    if (m.t === 'join') return join(this, m);
    if (!this.room) return;
    // reenvía estados, configuración y largada a los demás, con el número de quien lo manda
    m.f = this.idx;
    const out = JSON.stringify(m);
    for (const p of this.room.p) if (p && p !== this) p.sendRaw(out);
  }
}

/* ---------- salas de hasta siete ---------- */
const rooms = new Map();
const MAX_P = 7;
const CHARS = ['beta', 'plomo', 'toby', 'michi', 'rocco', 'sombra', 'dulce', 'nala', 'copito', 'rayo', 'bambu', 'coco', 'rosita'];
function newCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c;
  do { c = Array.from({ length: 4 }, () => A[crypto.randomInt(A.length)]).join(''); } while (rooms.has(c));
  return c;
}
function create(c, m) {
  leave(c);
  c.char = CHARS.includes(m.char) ? m.char : 'beta';
  const code = newCode(), room = { code, p: new Array(MAX_P).fill(null) };
  room.p[0] = c;
  rooms.set(code, room); c.room = room; c.idx = 0;
  c.send({ t: 'created', code, id: 0 });
}
function join(c, m) {
  const room = rooms.get(String(m.code || '').toUpperCase());
  if (!room) return c.send({ t: 'error', msg: 'No existe una partida con ese código.' });
  if (room.p.includes(c)) return c.send({ t: 'error', msg: 'Ya estás en esa partida.' });
  const idx = room.p.indexOf(null);
  if (idx < 0) return c.send({ t: 'error', msg: 'Esa partida está llena: entran hasta ' + MAX_P + ' jugadores.' });
  leave(c);
  // cada jugador corre con un animal distinto: si el suyo está ocupado, le toca el primero libre
  const used = new Set(room.p.filter(Boolean).map(p => p.char));
  let ch = CHARS.includes(m.char) ? m.char : 'beta';
  if (used.has(ch)) ch = CHARS.find(k => !used.has(k));
  c.char = ch; room.p[idx] = c; c.room = room; c.idx = idx;
  c.send({ t: 'joined', code: room.code, id: idx, char: ch, players: room.p.filter(p => p && p !== c).map(p => ({ id: p.idx, char: p.char })) });
  for (const p of room.p) if (p && p !== c) p.send({ t: 'peer', id: idx, char: ch });
}
function leave(c) {
  const room = c.room;
  if (!room) return;
  c.room = null;
  if (c.idx === 0) {
    rooms.delete(room.code);
    for (const p of room.p) if (p && p !== c) { p.room = null; p.send({ t: 'left', id: 0, host: true }); }
  } else {
    room.p[c.idx] = null;
    for (const p of room.p) if (p) p.send({ t: 'left', id: c.idx });
  }
}

server.on('upgrade', (req, sock) => {
  const key = req.headers['sec-websocket-key'];
  if (req.url !== '/ws' || String(req.headers.upgrade).toLowerCase() !== 'websocket' || !key) { sock.destroy(); return; }
  const accept = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
  new Conn(sock);
});

// Ping cada 25 s: mantiene viva la conexión y corta las que no responden.
setInterval(() => {
  for (const c of conns) {
    if (!c.alive) { c.end(); continue; }
    c.alive = false; c.frame(9, Buffer.alloc(0));
  }
}, 25000);

server.listen(PORT, () => console.log('Beta Rally escuchando en el puerto ' + PORT));
