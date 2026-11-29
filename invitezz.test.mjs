import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import test from 'node:test';
import { respond, startCall } from './voice.mjs';
import { handleRequest, openStore } from './server.mjs';

const event = { title: 'Wedding', venue: 'Kondapur', date: '2026-12-15', time: '19:00', host: 'the Reddy family' };
function open(locale) {
  const guest = { name: 'Lakshmi', status: 'Pending', attendees: 0 };
  const call = startCall(event, guest, locale);
  return { guest, call, reply: text => respond(event, guest, call, { text }) };
}

test('Telugu code-switching takes consent, confirms four, and confirms a correction to five', () => {
  const { guest, call, reply } = open('te-IN');
  reply('Four people are coming');
  assert.equal(call.state, 'permission');
  reply('Avunu, cheppandi');
  reply('Yes, memu four members vastamu. Venue ekkada?');
  assert.equal(call.proposed, 4);
  assert.equal(guest.status, 'Pending');
  assert.match(call.history.at(-2).text, /Kondapur/);
  reply('Avunu, confirm cheyyandi');
  assert.equal(guest.attendees, 4);
  reply('Actually aiduguram vastam');
  assert.equal(guest.attendees, 4);
  reply('Avunu');
  assert.equal(guest.attendees, 5);
  assert.equal(guest.status, 'Confirmed');
  reply('Location WhatsApp lo pampandi');
  assert.match(guest.preview, /Kondapur/);
});

test('a tentative or ambiguous headcount does not confirm an old proposal', () => {
  const { guest, call, reply } = open('en-IN');
  reply('Yes');
  reply('Four people are coming');
  reply('Yes, four or five');
  assert.equal(guest.attendees, 0);
  assert.equal(call.state, 'confirmation');
  reply('Maybe five');
  assert.equal(guest.status, 'Pending');
  assert.equal(call.proposed, null);
  reply('Yes');
  assert.equal(guest.reminder, true);
});

test('Hindi and Tamil work with native and romanized numbers', () => {
  const hindi = open('hi-IN');
  hindi.reply('हाँ');
  hindi.reply('५ लोग आएँगे');
  hindi.reply('Haan, confirm');
  assert.equal(hindi.guest.attendees, 5);
  const tamil = open('ta-IN');
  tamil.reply('Aama, seri');
  tamil.reply('Naalu per varuvom');
  tamil.reply('Aama, confirm');
  assert.equal(tamil.guest.attendees, 4);
});

test('noise recovery, interruption and opt-out preserve state', () => {
  const { guest, call, reply } = open('en-IN');
  const action = action => respond(event, guest, call, { action });
  reply('Yes');
  reply('Four people are coming');
  action('noise');
  action('noise');
  assert.match(call.history.at(-1).text, /switch languages/);
  action('pause');
  assert.throws(() => reply('Yes'), /Resume/);
  action('resume');
  reply('Yes');
  reply('Stop calling');
  assert.equal(guest.attendees, 4);
  assert.equal(guest.optOut, true);
  assert.throws(() => startCall(event, guest, 'en-IN'), /opted out/);
});

test('callback and declined paths record the correct status', () => {
  const callback = open('te-IN');
  callback.reply('Call me tomorrow');
  assert.equal(callback.guest.status, 'Callback');
  assert.equal(callback.guest.callback, 'Tomorrow');
  const declined = open('en-IN');
  declined.reply('Yes');
  declined.reply('I cannot attend');
  assert.equal(declined.guest.status, 'Declined');
});

test('HTTP handlers for the page, event edits, queue, summary and SQLite persistence', async () => {
  const data = await mkdtemp(join(tmpdir(), 'invitezz-test-'));
  let store = openStore(data);
  let cookie;
  async function get(path, body, persisted = true) {
    const req = Readable.from(body ? [JSON.stringify(body)] : []);
    Object.assign(req, { url: path, method: body ? 'POST' : 'GET', headers: persisted && cookie ? { cookie } : {} });
    let status, payload;
    const res = {
      setHeader(key, value) {
        if (key === 'Set-Cookie' && persisted) cookie = value.split(';')[0];
      },
      writeHead(code) { status = code; },
      end(value) { payload = String(value); },
    };
    await handleRequest(req, res, store);
    assert.equal(status, 200, payload);
    return path === '/' ? payload : JSON.parse(payload);
  }
  try {
    assert.match(await get('/'), /Guest preview/);
    const initial = await get('/api/state');
    assert.equal(initial.guests.length, 10);
    const seededId = initial.events[0].id;
    assert.equal((await get('/api/summary?event=' + seededId)).attendees, 5);
    const draft = await get('/api/events', event);
    const eventId = draft.eventId;
    await get('/api/events', { ...event, id: eventId, title: 'Venue Test' });
    const imported = await get('/api/guests', { eventId, rows: [
      { name: 'Lakshmi Demo', language: 'Telugu' },
      { name: 'Meera Demo', language: 'Hindi' },
    ] });
    const [firstGuest, secondGuest] = imported.guests.filter(guest => guest.eventId === eventId);
    const guestId = firstGuest.id;
    const web = await get('/api/rsvp', { eventId, guestId, status: 'Confirmed', attendees: 2 });
    assert.equal(web.guests.find(guest => guest.id === guestId).rsvpSource, 'invitation');
    assert.equal((await get('/api/summary?event=' + eventId)).attendees, 2);
    await get('/api/rsvp', { eventId, guestId, status: 'Pending' });
    const queued = await get('/api/queue', { eventId, guestId: secondGuest.id });
    assert.equal(queued.queued, 1);
    assert.equal(queued.guests.find(guest => guest.id === guestId).queued, false);
    const other = await get('/api/calls/start', { eventId, guestId: secondGuest.id });
    assert.equal(other.guests.find(guest => guest.id === secondGuest.id).calls[0].language, 'hi-IN');
    assert.equal((await get('/api/queue', { eventId })).queued, 1);
    await get('/api/calls/start', { eventId, guestId });
    const reply = text => get('/api/calls/reply', { eventId, guestId, text });
    await reply('Avunu');
    await reply('Memu four members vastamu');
    assert.equal((await get('/api/summary?event=' + eventId)).attendees, 0);
    await reply('Avunu');
    await reply('Actually five people will come');
    assert.equal((await get('/api/summary?event=' + eventId)).attendees, 4);
    await reply('Avunu');
    assert.equal((await get('/api/summary?event=' + eventId)).attendees, 5);
    store.close();
    store = openStore(data);
    const saved = await get('/api/state');
    assert.equal(saved.events.find(e => e.id === eventId).title, 'Venue Test');
    assert.equal(saved.guests.find(g => g.id === guestId).attendees, 5);
    assert.equal(saved.guests.find(g => g.id === guestId).rsvpSource, 'voice');
    assert.equal((await get('/api/state', undefined, false)).events.length, 1);
  } finally {
    store.close();
    await rm(data, { recursive: true, force: true });
  }
});

