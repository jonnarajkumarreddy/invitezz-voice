const byId = id => document.getElementById(id);
const languageNames = { 'te-IN': 'Telugu', 'hi-IN': 'Hindi', 'ta-IN': 'Tamil', 'en-IN': 'English' };
const states = { permission: 'Awaiting consent', rsvp: 'Waiting for RSVP', confirmation: 'Waiting for count confirmation', questions: 'Guest questions', closing: 'Call ended' };
const timeFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

function element(tag, value, className) {
  const item = document.createElement(tag);
  if (value != null) item.textContent = value;
  if (className) item.className = className;
  return item;
}

function options(select, entries, current) {
  select.replaceChildren(...entries.map(([key, value]) => new Option(value, key)));
  select.value = current;
}

let state = { events: [], guests: [] };
let eventId = '';
let guestId = '';
let pending = false;
let recognition;
let activeView = 'host';
const currentEvent = () => state.events.find(item => item.id === eventId);
const currentGuests = () => state.guests.filter(item => item.eventId === eventId);
const currentGuest = () => currentGuests().find(item => item.id === guestId);
const currentCall = () => currentGuest()?.calls.at(-1);
const language = byId('language');
const callGuest = byId('call-guest');
const speechStatus = byId('speech-status');

function notify(message, error = false) {
  const node = byId('notice');
  node.textContent = message;
  node.dataset.error = error;
}

async function request(path, body) {
  const response = await fetch(path, body === undefined ? {} : {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const value = await response.json();
  if (!response.ok) throw new Error(value.error || 'The request failed.');
  return value;
}

function speak(text, locale) {
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
  speechSynthesis.cancel();
  const voices = speechSynthesis.getVoices();
  const voice = voices.find(item => item.lang.toLowerCase() === locale.toLowerCase())
    || voices.find(item => item.lang.toLowerCase().startsWith(locale.slice(0, 2)));
  if (!locale.startsWith('en') && !voice) {
    if (voices.length) speechStatus.textContent = 'No ' + languageNames[locale] + ' playback voice is installed. Read the transcript or change language.';
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  if (voice) utterance.voice = voice;
  utterance.lang = locale;
  utterance.rate = .91;
  utterance.onerror = error => {
    if (!['canceled', 'interrupted'].includes(error.error)) speechStatus.textContent = 'Playback is unavailable. The reply is in the transcript.';
  };
  speechSynthesis.speak(utterance);
}

function stopVoice() {
  recognition?.abort();
  window.speechSynthesis?.cancel();
}

function renderStats(guests) {
  const confirmed = guests.filter(guest => guest.status === 'Confirmed');
  const count = status => guests.filter(guest => guest.status === status).length;
  const pairs = [
    ['Confirmed attendees', confirmed.reduce((total, guest) => total + guest.attendees, 0)],
    ['Confirmed guest records', confirmed.length],
    ['Pending', count('Pending')],
    ['Declined', count('Declined')],
    ['Callbacks', guests.filter(guest => guest.callback).length],
  ];
  byId('stats').replaceChildren(...pairs.map(([label, value]) => {
    const card = element('div', null, 'stat');
    card.append(element('span', label), element('b', value));
    return card;
  }));
}

function selectGuest(id, fromList = false) {
  if (!currentGuests().some(guest => guest.id === id)) return;
  if (guestId !== id) {
    stopVoice();
    guestId = id;
    speechStatus.textContent = '';
    byId('guest-reply').value = '';
    render();
  }
  if (fromList) {
    if (window.matchMedia('(max-width: 920px)').matches) byId('call-panel').scrollIntoView({ block: 'start' });
    callGuest.focus({ preventScroll: true });
  }
}

function renderGuests(guests) {
  const query = byId('guest-search').value.trim().toLowerCase();
  const filter = byId('guest-filter').value;
  const shown = guests.filter(guest =>
    (!filter || guest.status === filter) &&
    (!query || [guest.name, languageNames[guest.language], guest.phone].some(value => value?.toLowerCase().includes(query)))
  );
  byId('guest-meta').textContent = (shown.length === guests.length ? guests.length : shown.length + ' of ' + guests.length)
    + ' guests · ' + guests.filter(g => g.queued && !g.optOut).length + ' in call queue';
  byId('guest-rows').replaceChildren(...shown.map(guest => {
    const row = element('tr', null, guest.id === guestId ? 'active' : '');
    const name = element('button', null, 'guest-name');
    name.type = 'button';
    name.setAttribute('aria-label', 'Select ' + guest.name + ' for call');
    name.setAttribute('aria-pressed', String(guest.id === guestId));
    name.onclick = () => selectGuest(guest.id, true);
    const initials = element('span', guest.name.split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join('').toUpperCase(), 'initials');
    initials.setAttribute('aria-hidden', 'true');
    const label = element('span');
    label.append(element('span', guest.name, 'guest-label'), element('span', languageNames[guest.language], 'guest-note'));
    name.append(initials, label);
    const first = element('td');
    first.append(name);
    const notes = [guest.rsvpSource === 'voice' ? 'Via voice' : guest.rsvpSource === 'invitation' ? 'Via invitation' : '', guest.optOut ? 'Opted out' : guest.queued ? '' : 'Awaiting invitation', guest.callback && 'Callback: ' + guest.callback, guest.humanFollowUp && 'Human follow-up', guest.reminder && 'Reminder requested'].filter(Boolean);
    if (notes.length) first.append(element('span', notes.join(' · '), 'guest-note'));
    const status = element('td');
    status.append(element('span', guest.status, 'pill ' + guest.status.toLowerCase()));
    const choose = element('button', guest.id === guestId ? 'Selected' : 'Select', 'secondary select-guest');
    choose.type = 'button';
    choose.setAttribute('aria-label', 'Choose ' + guest.name);
    choose.setAttribute('aria-pressed', String(guest.id === guestId));
    choose.onclick = () => selectGuest(guest.id, true);
    const controls = element('td');
    controls.append(choose);
    row.append(first, status, element('td', guest.attendees || '—'), controls);
    return row;
  }));
  if (!shown.length) {
    const row = byId('guest-rows').insertRow();
    const cell = row.insertCell();
    cell.colSpan = 4;
    cell.textContent = guests.length ? 'No guests match your search.' : 'Add a guest or import a guest list to get started.';
  }
  const unqueued = guests.filter(guest => !guest.queued && !guest.optOut).length;
  const queue = byId('queue-guests');
  queue.textContent = unqueued ? 'Prepare ' + unqueued + ' invitation' + (unqueued === 1 ? '' : 's') : 'Invitation queue ready';
  queue.disabled = !unqueued || pending;
}

const exampleTurns = {
  'en-IN': { permission: ['Yes, go ahead'], rsvp: ['Four people are coming', 'I cannot attend', 'Maybe', 'Call me tomorrow'], confirmation: ['Yes, confirm'], questions: ['Actually five people are coming', 'Where is the venue?', 'Send the location on WhatsApp'] },
  'te-IN': { permission: ['Avunu, cheppandi'], rsvp: ['Yes, memu four members vastamu. Venue ekkada?', 'Call me tomorrow', 'Maybe'], confirmation: ['Avunu, confirm cheyyandi'], questions: ['Actually aiduguram vastam', 'Venue ekkada?', 'Location WhatsApp lo pampandi'] },
  'hi-IN': { permission: ['Haan, boliye'], rsvp: ['Haan, chaar log aayenge', 'Call me tomorrow', 'Shayad'], confirmation: ['Haan, confirm'], questions: ['Actually paanch log aayenge', 'Venue kahan?', 'WhatsApp location'] },
  'ta-IN': { permission: ['Aama, seri'], rsvp: ['Naalu per varuvom', 'Call me tomorrow', 'Maybe'], confirmation: ['Aama, confirm'], questions: ['Actually anju per varuvom', 'Venue enga?', 'WhatsApp location'] },
};

function formatTime(at) {
  return timeFormat.format(new Date(at));
}

function renderCall() {
  const guest = currentGuest();
  const call = currentCall();
  const locale = call?.language || guest?.language || 'en-IN';
  const isOpen = call && call.state !== 'closing';
  const canReply = isOpen && !call.incomplete;
  const entries = currentGuests().map(item => [item.id, item.name]);
  options(callGuest, entries.length ? entries : [['', 'No guests yet']], guestId);
  callGuest.disabled = !entries.length;
  byId('call-stage').textContent = !guest ? 'No guest selected' : guest.optOut ? 'Opted out' : call?.incomplete ? 'Paused' : call ? states[call.state] : 'Ready to start';
  options(language, Object.entries(languageNames), locale);
  language.disabled = !guest || !!guest.optOut || pending;
  byId('start-call').textContent = guest && !guest.queued ? 'Prepare & start call' : call ? 'New simulated call' : 'Start simulated call';
  byId('start-call').disabled = pending || !guest || !!guest.optOut || (isOpen && !call.incomplete);
  byId('pause-call').textContent = call?.incomplete ? 'Resume' : 'Pause';
  byId('pause-call').disabled = !isOpen || pending;
  byId('end-call').disabled = !canReply || pending;
  for (const id of ['noise', 'guest-mic', 'guest-reply', 'send-reply']) byId(id).disabled = !canReply || pending;
  const transcript = byId('transcript');
  transcript.replaceChildren();
  if (call?.history.length) {
    for (const turn of call.history) {
      const bubble = element('div', null, 'turn ' + turn.role);
      const title = turn.role === 'assistant' ? 'INVITEZZ AI' : guest.name;
      const message = element('p', turn.text);
      message.lang = turn.language;
      bubble.append(element('small', title + ' · ' + formatTime(turn.at)), message);
      transcript.append(bubble);
    }
    transcript.scrollTop = transcript.scrollHeight;
  } else {
    const prompt = guest ? 'Start a simulated call with ' + guest.name + ' to see the invitation and transcript.' : 'Add a guest to start a simulated call.';
    transcript.append(element('p', prompt, 'empty'));
  }
  const previous = guest?.calls.slice(0, -1).reverse() || [];
  byId('history').hidden = !previous.length;
  byId('history-rows').replaceChildren(...previous.map(item => {
    const log = document.createElement('details');
    log.append(element('summary', formatTime(item.history[0].at) + ' · ' + (item.incomplete ? 'Incomplete' : 'Ended')));
    item.history.forEach(turn => log.append(element('p', formatTime(turn.at) + ' · ' + turn.role + ' · ' + turn.text)));
    return log;
  }));
  const preview = byId('preview');
  preview.hidden = !guest?.preview;
  if (guest?.preview) preview.replaceChildren(element('strong', 'WhatsApp preview · Simulated'), element('p', guest.preview));
  byId('examples').replaceChildren(...(canReply ? exampleTurns[locale][call.state] || [] : []).map(example => {
    const button = element('button', example);
    button.type = 'button';
    button.disabled = pending;
    button.onclick = () => submitReply({ text: example });
    return button;
  }));
}

function localEventDate(event) {
  const date = new Date(event.date + 'T' + event.time + ':00+05:30');
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short', day: 'numeric', month: 'long', year: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata',
  }).format(date) + ' IST';
}

const invitationForm = byId('invitation-response');
const invitationFeedback = byId('invitation-feedback');

function renderInvitation(event) {
  const guests = currentGuests();
  const guest = currentGuest();
  options(byId('preview-guest'), guests.length ? guests.map(item => [item.id, item.name]) : [['', 'No guests yet']], guestId);
  byId('preview-guest').disabled = !guests.length || pending;
  byId('invitation-title').textContent = event.title;
  byId('invitation-host').textContent = 'An invitation from ' + event.host;
  byId('invitation-greeting').textContent = guest ? guest.name + ', you’re invited.' : 'You’re invited.';
  byId('invitation-date').textContent = localEventDate(event);
  byId('invitation-venue').textContent = event.venue;
  const map = byId('invitation-map');
  map.hidden = !event.mapUrl;
  if (event.mapUrl) map.href = event.mapUrl;
  else map.removeAttribute('href');

  invitationForm.hidden = !guest;
  byId('invitation-empty').hidden = !!guest;
  if (!guest) return;
  byId('invitation-status').textContent = guest.status === 'Confirmed' ? 'Going · ' + guest.attendees : guest.status === 'Declined' ? 'Can’t go' : '';
  invitationForm.elements.answer.value = guest.status === 'Confirmed' || guest.status === 'Declined' ? guest.status : guest.rsvpSource === 'invitation' ? 'Pending' : '';
  invitationForm.elements.attendees.value = guest.attendees || 1;
  syncPartyField();
}

function syncPartyField() {
  const going = invitationForm.elements.answer.value === 'Confirmed';
  byId('party-field').hidden = !going;
  invitationForm.elements.attendees.disabled = !going;
}

function changeView(view) {
  if (activeView !== view) stopVoice();
  activeView = view;
  byId('host-view').hidden = view !== 'host';
  byId('guest-view').hidden = view !== 'guest';
  byId('host-view-button').setAttribute('aria-pressed', String(view === 'host'));
  byId('guest-view-button').setAttribute('aria-pressed', String(view === 'guest'));
  render();
}

byId('host-view-button').onclick = () => changeView('host');
byId('guest-view-button').onclick = () => changeView('guest');
byId('preview-guest').onchange = event => {
  invitationFeedback.textContent = '';
  invitationForm.querySelector('.form-error').textContent = '';
  selectGuest(event.target.value);
};
invitationForm.onchange = () => { invitationFeedback.textContent = ''; syncPartyField(); };
invitationForm.onsubmit = async event => {
  event.preventDefault();
  if (!currentGuest()) return;
  invitationFeedback.textContent = '';
  invitationForm.querySelector('.form-error').textContent = '';
  const status = invitationForm.elements.answer.value;
  const attendees = status === 'Confirmed' ? invitationForm.elements.attendees.valueAsNumber : 0;
  const selected = { eventId, guestId };
  const saved = await mutate('/api/rsvp', { ...selected, status, attendees }, null, invitationForm);
  if (saved && eventId === selected.eventId && guestId === selected.guestId) {
    invitationFeedback.textContent = 'RSVP saved. The organizer can see your response.';
  }
};

function render() {
  const event = currentEvent();
  if (!event) return;
  options(byId('event-picker'), state.events.map(item => [item.id, item.title]), eventId);
  byId('event-title').textContent = event.title;
  byId('event-meta').textContent = localEventDate(event) + ' · ' + event.venue;
  renderStats(currentGuests());
  renderGuests(currentGuests());
  renderCall();
  if (activeView === 'guest') renderInvitation(event);
}

function selectEvent(id) {
  stopVoice();
  eventId = id;
  guestId = currentGuests()[0]?.id || '';
  byId('guest-search').value = '';
  byId('guest-filter').value = '';
  byId('guest-reply').value = '';
  invitationFeedback.textContent = '';
  byId('organizer-answer').textContent = '';
  speechStatus.textContent = '';
  render();
}

async function mutate(path, body, message, form) {
  if (pending) return;
  pending = true;
  notify('');
  const submit = form?.querySelector('button[type="submit"], button.primary:last-of-type');
  if (submit) submit.disabled = true;
  try {
    const value = await request(path, body);
    state = value;
    if (path === '/api/events' && value.eventId !== eventId) selectEvent(value.eventId);
    if (!guestId) guestId = currentGuests()[0]?.id || '';
    if (message) notify(typeof message === 'function' ? message(value) : message);
    return value;
  } catch (error) {
    if (form) form.querySelector('.form-error').textContent = error.message;
    else notify(error.message, true);
  } finally {
    pending = false;
    if (submit) submit.disabled = false;
    render();
  }
}

byId('event-picker').onchange = input => selectEvent(input.target.value);
callGuest.onchange = input => selectGuest(input.target.value);
byId('guest-search').oninput = () => renderGuests(currentGuests());
byId('guest-filter').onchange = () => renderGuests(currentGuests());
byId('queue-guests').onclick = () => {
  const count = currentGuests().filter(guest => !guest.queued && !guest.optOut).length;
  if (count && confirm('Prepare simulated invitations for ' + count + ' guest records?')) {
    mutate('/api/queue', { eventId }, result => result.queued + ' invitations prepared for simulation.');
  }
};

function openDialog(id) {
  const modal = byId(id);
  modal.querySelector('form').reset();
  modal.querySelector('.form-error').textContent = '';
  modal.showModal();
  return modal;
}

function openEvent(event = {}) {
  const modal = openDialog('event-dialog');
  const form = modal.querySelector('form');
  form.dataset.eventId = event.id || '';
  byId('event-dialog-title').textContent = event.id ? 'Edit event' : 'New event';
  for (const name of ['title', 'date', 'time', 'venue', 'host', 'mapUrl']) form.elements[name].value = event[name] || '';
}

byId('new-event').onclick = () => openEvent();
byId('edit-event').onclick = () => openEvent(currentEvent());
byId('add-guest').onclick = () => openDialog('guest-dialog');
byId('import-guests').onclick = () => openDialog('csv-dialog');
for (const button of document.querySelectorAll('[data-close]')) button.onclick = () => button.closest('dialog').close();
options(byId('guest-form').elements.language, Object.entries(languageNames), 'te-IN');

byId('event-form').onsubmit = async event => {
  event.preventDefault();
  const form = event.target;
  const data = Object.fromEntries(new FormData(form));
  if (await mutate('/api/events', { id: form.dataset.eventId, ...data }, 'Event saved.', form)) form.closest('dialog').close();
};
byId('guest-form').onsubmit = async event => {
  event.preventDefault();
  const form = event.target;
  const rows = [Object.fromEntries(new FormData(form))];
  if (await mutate('/api/guests', { eventId, rows }, 'Guest added. Prepare an invitation to add this guest to the call queue.', form)) form.closest('dialog').close();
};

function parseCsv(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  const endField = () => { row.push(field.trim()); field = ''; };
  const endRow = () => { endField(); if (row.some(Boolean)) rows.push(row); row = []; };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted && ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
    else if (ch === '"' && (quoted || field === '')) quoted = !quoted;
    else if (!quoted && ch === ',') endField();
    else if (!quoted && ch === '\n') endRow();
    else if (!quoted && ch === '\r' && text[i + 1] !== '\n') endRow();
    else if (quoted || ch !== '\r') field += ch;
  }
  if (quoted) throw new Error('The CSV contains an unclosed quote.');
  endRow();
  const headers = rows.shift()?.map(text => text.replace(/^\uFEFF/, '').toLowerCase());
  if (!headers?.includes('name') || !rows.length) throw new Error('Include a name header and at least one guest.');
  if (rows.some(row => row.length !== headers.length)) throw new Error('Each row must have the same number of columns as the header.');
  return rows.map(row => Object.fromEntries(headers.map((name, index) => [name, row[index]])));
}

byId('csv-form').onsubmit = async event => {
  event.preventDefault();
  const form = event.target;
  try {
    const file = form.elements.file.files[0];
    if (file.size > 200_000) throw new Error('Choose a CSV smaller than 200 KB.');
    const rows = parseCsv(await file.text());
    if (await mutate('/api/guests', { eventId, rows }, result => result.added + ' guests imported.', form)) form.closest('dialog').close();
  } catch (error) {
    form.querySelector('.form-error').textContent = error.message;
  }
};

byId('start-call').onclick = async () => {
  stopVoice();
  const selection = { eventId, guestId, language: language.value };
  if (!currentGuest()?.queued && !await mutate('/api/queue', selection)) return;
  if (eventId !== selection.eventId || guestId !== selection.guestId) return;
  if (await mutate('/api/calls/start', selection) && guestId === selection.guestId) speakCall(0);
};
byId('pause-call').onclick = () => submitReply({ action: currentCall()?.incomplete ? 'resume' : 'pause' });
byId('end-call').onclick = () => submitReply({ action: 'end' });
byId('noise').onclick = () => submitReply({ action: 'noise' });
language.onchange = async () => {
  if (currentCall() && currentCall().state !== 'closing') await submitReply({ action: 'language', language: language.value });
};
byId('reply-form').onsubmit = event => {
  event.preventDefault();
  submitReply({ text: byId('guest-reply').value });
};

function speakCall(previousLength) {
  const turns = currentCall()?.history.slice(previousLength).filter(turn => turn.role === 'assistant') || [];
  if (turns.length) speak(turns.map(turn => turn.text).join(' '), turns.at(-1).language);
}

async function submitReply(body) {
  if (pending) return;
  const previousLength = currentCall()?.history.length || 0;
  const previousGuest = guestId;
  stopVoice();
  if (await mutate('/api/calls/reply', { eventId, guestId, ...body })) {
    byId('guest-reply').value = '';
    if (guestId === previousGuest) speakCall(previousLength);
  }
}

function listen(button, input, locale, submit) {
  if (recognition) { recognition.stop(); return; }
  window.speechSynthesis?.cancel();
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    speechStatus.textContent = 'Speech recognition is unavailable in this browser. Type your reply to continue.';
    input.focus();
    return;
  }
  const session = new SpeechRecognition();
  recognition = session;
  session.lang = locale;
  session.interimResults = true;
  session.onstart = () => { button.setAttribute('aria-pressed', 'true'); speechStatus.textContent = 'Listening…'; };
  session.onresult = event => {
    const results = Array.from(event.results);
    const spoken = results.map(item => item[0].transcript).join(' ');
    input.value = spoken;
    if (results.at(-1)?.isFinal) {
      speechStatus.textContent = 'Captured. You can edit the transcript before sending.';
      if (submit) submit();
    }
  };
  session.onerror = event => {
    if (event.error === 'aborted') return;
    speechStatus.textContent = event.error === 'not-allowed'
      ? 'Microphone permission is blocked. Allow it in site settings or type your reply.'
      : 'Speech recognition did not return clear audio. Try again or type your reply.';
    input.focus();
  };
  session.onend = () => { if (recognition === session) recognition = undefined; button.setAttribute('aria-pressed', 'false'); };
  try { session.start(); } catch {
    recognition = undefined;
    speechStatus.textContent = 'The microphone could not start. Type your reply instead.';
  }
}
byId('guest-mic').onclick = () => listen(byId('guest-mic'), byId('guest-reply'), language.value);
byId('organizer-mic').onclick = () => listen(byId('organizer-mic'), byId('organizer-command'), 'en-IN', () => byId('organizer-form').requestSubmit());

const monthNames = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
function organizerDraft(command) {
  const date = command.match(/\b(\d{4}-\d{2}-\d{2})\b/)?.[1]
    || command.match(new RegExp('\\b(' + monthNames.join('|') + ')\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s+(\\d{4}))?', 'i'));
  const time = command.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
  const type = command.match(/\b(wedding|birthday|housewarming|community event|family function)\b/i)?.[0];
  const city = command.match(/\bin\s+([^,.!?]+)[.!?]?$/i)?.[1];
  const hours = time && Number(time[1]) % 12 + (time[3].toLowerCase() === 'pm' ? 12 : 0);
  let dateValue = typeof date === 'string' ? date : '';
  if (Array.isArray(date)) {
    const month = String(monthNames.indexOf(date[1].toLowerCase()) + 1).padStart(2, '0');
    const monthDay = month + '-' + date[2].padStart(2, '0');
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
    const year = Number(today.slice(0, 4)) + (today.slice(5) > monthDay ? 1 : 0);
    dateValue = (date[3] || year) + '-' + monthDay;
  }
  return {
    title: type ? type[0].toUpperCase() + type.slice(1) : '',
    date: dateValue,
    time: time && Number(time[1]) >= 1 && Number(time[1]) <= 12 ? String(hours).padStart(2, '0') + ':' + (time[2] || '00') : '',
    city,
  };
}

byId('organizer-form').onsubmit = async event => {
  event.preventDefault();
  const input = byId('organizer-command');
  const command = input.value.trim();
  const answer = byId('organizer-answer');
  if (/create|new event|plan a/i.test(command)) {
    const draft = organizerDraft(command);
    openEvent(draft);
    const venueField = byId('event-form').elements.venue;
    venueField.placeholder = draft.city ? 'Exact venue in ' + draft.city : 'Exact venue';
    answer.textContent = 'What is the exact venue and who is hosting? For a wedding, add the couple’s names in the event name. Review the date before saving.';
    speak(answer.textContent, 'en-IN');
    return;
  }
  if (!/confirm|rsvp|attend|pending|declined|callback|summary|how many/i.test(command)) {
    answer.textContent = 'Ask for the RSVP summary or say “Create a wedding for December 15, 2026 at 7 PM in Hyderabad.”';
    return;
  }
  try {
    const totals = await request('/api/summary?event=' + encodeURIComponent(eventId));
    answer.textContent = totals.confirmed + ' guest records are confirmed, representing ' + totals.attendees
      + ' attendees. ' + totals.pending + ' pending, ' + totals.declined + ' declined, and ' + totals.callback + ' awaiting a callback.';
    speak(answer.textContent, 'en-IN');
  } catch (error) { answer.textContent = error.message; }
};

try {
  state = await request('/api/state');
  selectEvent(state.events[0].id);
} catch (error) {
  notify('The workspace could not load. ' + error.message, true);
}

