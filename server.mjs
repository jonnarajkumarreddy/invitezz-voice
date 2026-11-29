import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { languages, respond, startCall } from './voice.mjs';

export function openStore(directory = process.env.DATA_DIR || 'data') {
  const dataDirectory = resolve(directory);
  mkdirSync(dataDirectory, { recursive: true });
  const db = new DatabaseSync(resolve(dataDirectory, 'invitezz.sqlite'));
  db.exec('PRAGMA journal_mode = WAL; CREATE TABLE IF NOT EXISTS workspaces (id TEXT PRIMARY KEY, payload TEXT NOT NULL)');
  return {
    load: db.prepare('SELECT payload FROM workspaces WHERE id = ?'),
    save: db.prepare('INSERT INTO workspaces VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET payload = excluded.payload'),
    close: () => db.close(),
  };
}

function seed() {
  const event = {
    id: 'hyderabad-wedding', title: 'Ananya & Arjun’s Wedding', date: '2026-12-15',
    time: '19:00', venue: 'Botanical Garden Road, Kondapur, Hyderabad',
    host: 'the Reddy family', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Botanical+Garden+Kondapur+Hyderabad',
  };
  const names = [
    ['Lakshmi Reddy', 'te-IN'], ['Ramesh Rao', 'te-IN'], ['Meera Sharma', 'hi-IN'],
    ['Karthik Raman', 'ta-IN'], ['Nandini Rao', 'en-IN'], ['Vijaya Reddy', 'te-IN'],
    ['Amit Verma', 'hi-IN'], ['Revathi Kumar', 'ta-IN'], ['Ravi Teja', 'te-IN'], ['Priya Menon', 'en-IN'],
  ];
  return {
    events: [event],
    guests: names.map(([name, language], index) => ({
      id: `guest-${index + 1}`, eventId: event.id, name, language, phone: '', queued: true,
      status: index === 1 || index === 4 ? 'Confirmed' : index === 7 ? 'Declined' : 'Pending',
      attendees: index === 1 ? 3 : index === 4 ? 2 : 0, calls: [],
    })),
  };
}

function summary(guests) {
  const totals = { confirmed: 0, attendees: 0, pending: 0, declined: 0, callback: 0 };
  for (const g of guests) {
    totals[g.status.toLowerCase()]++;
    if (g.callback && g.status !== 'Callback') totals.callback++;
    if (g.status === 'Confirmed') totals.attendees += g.attendees;
  }
  return totals;
}

function clean(value, length = 150) {
  return String(value ?? '').trim().slice(0, length);
}

function eventDetails(input) {
  const event = Object.fromEntries(['title', 'date', 'time', 'venue', 'host', 'mapUrl'].map(key => [key, clean(input[key], key === 'mapUrl' ? 600 : 180)]));
  if (['title', 'date', 'time', 'venue', 'host'].some(key => !event[key])) throw new Error('Fill in the event name, date, time, venue and host.');
  const date = new Date(event.date + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(event.date) || Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== event.date || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(event.time)) throw new Error('Enter a valid date and time.');
  if (event.mapUrl && !/^https?:\/\//i.test(event.mapUrl)) throw new Error('Enter a valid map URL.');
  return event;
}

function guestDetails(row, eventId) {
  const name = clean(row.name);
  const phone = clean(row.phone, 25);
  if (!name) throw new Error('Each guest needs a name.');
  if (phone && !/^\+?[\d ()-]{7,23}$/.test(phone)) throw new Error(`Check the phone number for ${name}.`);
  const languageInput = clean(row.language, 30);
  const language = Object.keys(languages).find(key => [key, key.slice(0, 2), languages[key]].some(token => token.toLowerCase() === languageInput.toLowerCase()));
  if (languageInput && !language) throw new Error(`Choose a supported language for ${name}.`);
  return { id: randomUUID(), eventId, name, phone, language: language || 'en-IN', status: 'Pending', attendees: 0, queued: false, calls: [] };
}

function inputBody(req) {
  return new Promise((resolveBody, reject) => {
    let size = 0;
    let body = '';
    req.setEncoding('utf8');
    req.on('data', chunk => {
      size += Buffer.byteLength(chunk);
      if (size < 250_000) body += chunk;
    });
    req.on('error', reject);
    req.on('end', () => {
      try {
        if (size >= 250_000) throw new Error('The request is too large.');
        const value = JSON.parse(body || '{}');
        if (!value || Array.isArray(value) || typeof value !== 'object') throw new Error('Expected a JSON object.');
        resolveBody(value);
      } catch (error) { reject(error); }
    });
  });
}

const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
]);

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

function workspace(req, res, { load, save }) {
  const supplied = req.headers.cookie?.match(/(?:^|;\s*)invitezz=([0-9a-f-]{36})(?:;|$)/i)?.[1];
  const existing = supplied && load.get(supplied);
  if (existing) return [supplied, JSON.parse(existing.payload)];
  const id = randomUUID();
  const state = seed();
  save.run(id, JSON.stringify(state));
  res.setHeader('Set-Cookie', `invitezz=${id}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000`);
  return [id, state];
}

function mutate(state, path, body) {
  if (path === '/api/events') {
    const details = eventDetails(body);
    const existing = state.events.find(event => event.id === body.id);
    if (existing) {
      Object.assign(existing, details);
      return { eventId: existing.id };
    }
    const id = randomUUID();
    state.events.push({ id, ...details });
    return { eventId: id };
  }
  const event = state.events.find(item => item.id === body.eventId);
  if (!event) throw new Error('Choose an event first.');
  if (path === '/api/guests') {
    if (!Array.isArray(body.rows) || !body.rows.length || body.rows.length > 200) throw new Error('Add between 1 and 200 guests at a time.');
    const guests = body.rows.map(row => guestDetails(row, event.id));
    state.guests.push(...guests);
    return { added: guests.length };
  }
  if (path === '/api/queue') {
    const guests = state.guests.filter(guest => guest.eventId === event.id && !guest.queued && !guest.optOut && (!body.guestId || guest.id === body.guestId));
    guests.forEach(guest => { guest.queued = true; });
    return { queued: guests.length };
  }
  const guest = state.guests.find(item => item.id === body.guestId && item.eventId === event.id);
  if (path === '/api/rsvp') {
    if (!guest) throw new Error('Select an invited guest.');
    const status = body.status;
    if (!['Confirmed', 'Pending', 'Declined'].includes(status)) throw new Error('Choose an RSVP response.');
    const attendees = status === 'Confirmed' ? body.attendees : 0;
    if (!Number.isInteger(attendees) || status === 'Confirmed' && (attendees < 1 || attendees > 99)) {
      throw new Error('Enter 1 to 99 attendees, including yourself.');
    }
    Object.assign(guest, { status, attendees, rsvpSource: 'invitation', updatedAt: new Date().toISOString() });
    return {};
  }
  if (!guest || !guest.queued) throw new Error('Select a guest from the simulation queue.');
  const language = Object.hasOwn(languages, body.language) ? body.language : guest.language;
  const previous = guest.calls.at(-1);
  if (path === '/api/calls/start') {
    if (previous && previous.state !== 'closing' && !previous.incomplete) previous.incomplete = true;
    guest.calls.push(startCall(event, guest, language));
    return {};
  }
  if (!previous) throw new Error('Start a simulated call first.');
  const text = clean(body.text, 700);
  if (!text && !['noise', 'language', 'pause', 'resume', 'end'].includes(body.action)) throw new Error('Speak or type a response.');
  respond(event, guest, previous, { text, action: body.action, language });
  return {};
}

const mutationPaths = new Set(['/api/events', '/api/guests', '/api/queue', '/api/rsvp', '/api/calls/start', '/api/calls/reply']);
export async function handleRequest(req, res, store) {
  try {
    const url = new URL(req.url, 'http://localhost');
    const path = url.pathname;
    if (req.method === 'GET' && assets.has(path)) {
      const [name, type] = assets.get(path);
      const contents = readFileSync(new URL(`./public/${name}`, import.meta.url));
      res.writeHead(200, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff' });
      res.end(contents);
    } else if (req.method === 'GET' && path === '/api/health') {
      send(res, 200, { ok: true });
    } else if (req.method === 'GET' && (path === '/api/state' || path === '/api/summary')) {
      const [, state] = workspace(req, res, store);
      if (path === '/api/state') send(res, 200, state);
      else {
        const eventId = url.searchParams.get('event');
        const totals = summary(state.guests.filter(guest => guest.eventId === eventId));
        send(res, 200, totals);
      }
    } else if (req.method === 'POST' && mutationPaths.has(path)) {
      if (req.headers['sec-fetch-site'] === 'cross-site') return send(res, 403, { error: 'Open INVITEZZ directly to make changes.' });
      const body = await inputBody(req);
      // Reads and writes happen synchronously together after the request body arrives.
      const [id, state] = workspace(req, res, store);
      const result = mutate(state, path, body);
      store.save.run(id, JSON.stringify(state));
      send(res, 200, { ...result, ...state });
    } else send(res, 404, { error: 'Page not found.' });
  } catch (error) {
    send(res, 400, { error: error.message });
  }
}

if (import.meta.main) {
  const port = Number(process.env.PORT || 3000);
  const store = openStore();
  createServer((req, res) => handleRequest(req, res, store))
    .listen(port, '0.0.0.0', () => console.log(`INVITEZZ Voice is running on port ${port}`));
}
