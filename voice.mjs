export const languages = {
  'te-IN': 'Telugu', 'hi-IN': 'Hindi', 'ta-IN': 'Tamil', 'en-IN': 'English',
};

const lines = {
  'en-IN': {
    greeting: (g, e) => `Hello ${g.name}! I’m the INVITEZZ AI assistant calling on behalf of ${e.host}. Is now a good time?`,
    invite: e => `You’re invited to ${e.title} on ${e.date} at ${e.time}, at ${e.venue}. Will you be attending?`,
    confirm: n => `Did I hear ${n} attendees? Shall I confirm that?`,
    saved: n => `Confirmed for ${n} attendees. Would you like venue details?`,
    venue: e => `The venue is ${e.venue}. The event is on ${e.date} at ${e.time}.`,
    callback: 'I’ve noted a callback request. Thank you!',
    pending: 'I’ve marked your response as pending. Would you like a reminder?',
    reminder: 'I’ve noted your reminder request.',
    decline: 'I’ve recorded that you won’t be attending. Thank you for letting me know.',
    repeat: 'I didn’t catch that clearly. Could you say it again?',
    fallback: 'Would you like to switch languages, type your reply, or ask for human follow-up?',
    count: 'How many people will attend, including you?',
    preview: 'I’ve prepared a WhatsApp preview with the venue details.',
    close: 'Thank you for your time. Goodbye!',
    optout: 'I’ve recorded your request to stop contact. Goodbye.',
    human: 'I’ve noted your request for a human follow-up.',
    interrupt: 'The conversation was paused. You can resume from this point.',
  },
  'te-IN': {
    greeting: (g, e) => `నమస్కారం ${g.name} గారు! నేను INVITEZZ ఏఐ సహాయకుడిని. ${e.host} తరఫున మాట్లాడుతున్నాను. ఇప్పుడు మాట్లాడవచ్చా?`,
    invite: e => `${e.title} కార్యక్రమానికి మీకు ఆహ్వానం. తేదీ ${e.date}, సమయం ${e.time}, వేదిక ${e.venue}. మీరు వస్తారా?`,
    confirm: n => `${n} మంది వస్తారని విన్నాను. నిర్ధారించనా?`,
    saved: n => `${n} మంది వస్తారని నమోదు చేశాను. వేదిక వివరాలు కావాలా?`,
    venue: e => `వేదిక ${e.venue}. తేదీ ${e.date}, సమయం ${e.time}.`,
    callback: 'మళ్లీ ఫోన్ చేయాలన్న మీ అభ్యర్థనను నమోదు చేశాను. ధన్యవాదాలు!',
    pending: 'మీ సమాధానాన్ని పెండింగ్‌లో ఉంచాను. మళ్లీ గుర్తు చేయాలా?',
    reminder: 'మళ్లీ గుర్తు చేయాలని నమోదు చేశాను.',
    decline: 'మీరు రాలేరని నమోదు చేశాను. తెలియజేసినందుకు ధన్యవాదాలు.',
    repeat: 'సరిగ్గా వినిపించలేదు. మరోసారి చెబుతారా?',
    fallback: 'భాష మార్చాలా, సమాధానం టైప్ చేస్తారా, లేక మా బృందం నుంచి ఫోన్ కావాలా?',
    count: 'మీతో కలిపి మొత్తం ఎంతమంది వస్తారు?',
    preview: 'వేదిక వివరాలతో వాట్సాప్ సందేశం ప్రివ్యూ సిద్ధం చేశాను.',
    close: 'మీ సమయానికి ధన్యవాదాలు. నమస్కారం!',
    optout: 'ఇకపై సంప్రదించవద్దని నమోదు చేశాను. నమస్కారం.',
    human: 'మా బృందం నుంచి ఫోన్ కావాలని నమోదు చేశాను.',
    interrupt: 'సంభాషణ ఆగింది. ఇక్కడి నుంచి మళ్లీ కొనసాగించవచ్చు.',
  },
  'hi-IN': {
    greeting: (g, e) => `नमस्ते ${g.name} जी! मैं INVITEZZ का एआई सहायक हूँ, ${e.host} की ओर से बात कर रहा हूँ। क्या अभी बात कर सकते हैं?`,
    invite: e => `आप ${e.title} में आमंत्रित हैं। तारीख ${e.date}, समय ${e.time}, जगह ${e.venue}। क्या आप आएँगे?`,
    confirm: n => `मैंने ${n} लोग सुना। पुष्टि कर दूँ?`,
    saved: n => `${n} लोगों की पुष्टि हो गई। आयोजन स्थल की जानकारी चाहिए?`,
    venue: e => `आयोजन स्थल ${e.venue} है। तारीख ${e.date}, समय ${e.time}।`,
    callback: 'मैंने फिर से कॉल करने का अनुरोध दर्ज किया है। धन्यवाद!',
    pending: 'आपका जवाब लंबित रखा है। क्या याद दिलाऊँ?',
    reminder: 'याद दिलाने का अनुरोध दर्ज कर लिया।',
    decline: 'आपका जवाब दर्ज किया है कि आप नहीं आ पाएँगे। धन्यवाद।',
    repeat: 'मुझे साफ़ सुनाई नहीं दिया। क्या फिर से बोलेंगे?',
    fallback: 'क्या आप भाषा बदलना, जवाब लिखना या किसी व्यक्ति से बात करना चाहेंगे?',
    count: 'आपको मिलाकर कुल कितने लोग आएँगे?',
    preview: 'जगह की जानकारी वाला WhatsApp संदेश का प्रीव्यू तैयार है।',
    close: 'धन्यवाद! नमस्ते।',
    optout: 'आगे संपर्क न करने का अनुरोध दर्ज किया है।',
    human: 'किसी व्यक्ति से बात करने का अनुरोध दर्ज किया है।',
    interrupt: 'बातचीत रुकी है। आप यहीं से जारी रख सकते हैं।',
  },
  'ta-IN': {
    greeting: (g, e) => `வணக்கம் ${g.name}! நான் INVITEZZ ஏஐ உதவியாளர். ${e.host} சார்பாக அழைக்கிறேன். இப்போது பேசலாமா?`,
    invite: e => `${e.title} நிகழ்ச்சிக்கு உங்களை அழைக்கிறோம். தேதி ${e.date}, நேரம் ${e.time}, இடம் ${e.venue}. வருவீர்களா?`,
    confirm: n => `${n} பேர் என்று கேட்டேன். உறுதி செய்யலாமா?`,
    saved: n => `${n} பேர் வருவது உறுதி செய்யப்பட்டது. இட விவரம் வேண்டுமா?`,
    venue: e => `நிகழ்ச்சி இடம் ${e.venue}. தேதி ${e.date}, நேரம் ${e.time}.`,
    callback: 'மீண்டும் அழைக்கும்படி பதிவு செய்தேன். நன்றி!',
    pending: 'உங்கள் பதில் நிலுவையில் உள்ளது. நினைவூட்ட வேண்டுமா?',
    reminder: 'நினைவூட்டல் கோரிக்கையைப் பதிவு செய்தேன்.',
    decline: 'நீங்கள் வர முடியாது என்று பதிவு செய்தேன். நன்றி.',
    repeat: 'தெளிவாகக் கேட்கவில்லை. மீண்டும் சொல்ல முடியுமா?',
    fallback: 'மொழியை மாற்றலாமா, தட்டச்சு செய்யலாமா அல்லது ஒருவருடன் பேச வேண்டுமா?',
    count: 'உங்களையும் சேர்த்து மொத்தம் எத்தனை பேர் வருவீர்கள்?',
    preview: 'இட விவரங்களுடன் WhatsApp செய்தியின் முன்னோட்டம் தயாராக உள்ளது.',
    close: 'உங்கள் நேரத்திற்கு நன்றி. வணக்கம்!',
    optout: 'இனி தொடர்புகொள்ள வேண்டாம் என்று பதிவு செய்தேன்.',
    human: 'ஒருவருடன் பேசுவதற்கான உங்கள் கோரிக்கையைப் பதிவு செய்தேன்.',
    interrupt: 'உரையாடல் இடைநிறுத்தப்பட்டது. இங்கிருந்து தொடரலாம்.',
  },
};

const counts = [
  'one|okaru|okkadu|ఒకరు|ఒక్కరు|ek|एक|oruvar|onnu|ஒருவர்|ஒன்று',
  'two|iddaram|iddaru|rend|రెండు|ఇద్దరు|ఇద్దరం|do|दो|rendu|irandu|இரண்டு|இருவர்',
  'three|mugguram|mugguru|moodu|ముగ్గురం|ముగ్గురు|మూడు|teen|तीन|moonu|மூன்று|மூவர்',
  'four|naluguram|naluguru|nalugu|నలుగురం|నలుగురు|నాలుగు|chaar|char|चार|naalu|நான்கு|நாலு',
  'five|aiduguram|aiduguru|aidooguru|aidu|ఐదుగురం|ఐదుగురు|ఐదు|paanch|panch|पाँच|पांच|anju|ஐந்து|அஞ்சு',
  'six|aaru|ఆరుగురు|ఆరు|chhe|छह|ஆறு',
  'seven|yedu|ఏడుగురు|ఏడు|saat|सात|ezhu|ஏழு',
  'eight|enimidi|ఎనిమిది|aath|आठ|ettu|எட்டு',
  'nine|tommidi|తొమ్మిది|nau|नौ|onbadhu|ஒன்பது',
  'ten|padi|పది|das|दस|pathu|பத்து',
].flatMap((row, index) => row.split('|').map(word => [word, index + 1]));
const countWords = new Map(counts);

function normalize(text) {
  return text.normalize('NFKC').toLowerCase().replace(/[౦-౯०-९௦-௯]/gu, digit => {
    const base = digit >= '௦' ? '௦' : digit >= '౦' ? '౦' : '०';
    return String(digit.codePointAt(0) - base.codePointAt(0));
  });
}

function headcount(text) {
  if (/\d\s*[.,–—-]\s*\d|\b(?:to|or|around|about|roughly|approximately)\b/u.test(text)) return null;
  const tokens = text.match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
  const found = tokens.flatMap(token => {
    if (countWords.has(token)) return [countWords.get(token)];
    return /^\d+$/.test(token) ? [Number(token)] : [];
  });
  return found.length === 1 && found[0] >= 1 && found[0] <= 99 ? found[0] : null;
}

const yes = /\b(yes|yeah|sure|ok|okay|confirm|haan|han|ha|avunu|sare|aama|aam|seri|cheppandi|boliye)\b|అవును|సరే|చెప్పండి|हाँ|हां|ठीक है|ஆம்|ஆமா|சரி/u;
const no = /\b(no|nope|nahi|nahin|kaadu|vaddu|illai)\b|కాదు|వద్దు|नहीं|இல்லை/u;
const coming = /\b(vast\w*|vasth\w*|coming|come|attend\w*|aay\w*|ayenge|varuv\w*|varom)\b|వస్త|हाज़िर|आएँगे|आएंगे|வருவ|பேர்|लोग|మంది/u;
const venue = /\b(venue|location|address|directions|where|ekkada|kahan|enga|map)\b|ఎక్కడ|వేదిక|कहाँ|पता|இடம்|எங்கே/u;
const uncertainty = /\b(maybe|not sure|might|possibly|chusi chepta|shayad|paarkalam)\b|చూసి చెప్త|చెప్పలేను|शायद|பார்க்கலாம்/u;
const confirmation = /^(?:yes|yeah|sure|ok|okay|confirm|haan|han|ha|avunu|sare|aama|aam|seri|అవును|సరే|हाँ|हां|ठीक है|ஆம்|ஆமா|சரி)(?:[\s,.!?]+(?:yes|haan|confirm|cheyyandi|please|go ahead|that.s right|correct|sounds good|నిర్ధారించండి|कर दीजिए|உறுதி செய்யுங்கள்))*[\s,.!?]*$/u;

export function detectLanguage(text, current) {
  if (/[\u0C00-\u0C7F]/u.test(text)) return 'te-IN';
  if (/[\u0900-\u097F]/u.test(text)) return 'hi-IN';
  if (/[\u0B80-\u0BFF]/u.test(text)) return 'ta-IN';
  if (/\b(avunu|cheppandi|ekkada|memu|naluguram|aiduguram|vast\w*|vasth\w*)\b/i.test(text)) return 'te-IN';
  if (/\b(haan|nahin|nahi|kahan|aayenge|boliye|kal karo)\b/i.test(text)) return 'hi-IN';
  if (/\b(aama|illai|varuvom|varom|enge|enga|seri)\b/i.test(text)) return 'ta-IN';
  return current;
}

export function startCall(event, guest, language) {
  if (guest.optOut) throw new Error('This guest has opted out.');
  const call = { language, state: 'permission', attempts: 0, proposed: null, reminderOffer: false, incomplete: false, history: [] };
  say(call, 'greeting', guest, event);
  return call;
}

function addTurn(call, role, text) {
  call.history.push({ role, text, at: new Date().toISOString(), language: call.language });
}

function say(call, key, ...args) {
  const line = lines[call.language][key];
  addTurn(call, 'assistant', typeof line === 'function' ? line(...args) : line);
}

function update(guest, status, attendees = 0) {
  guest.status = status;
  guest.attendees = attendees;
  guest.rsvpSource = 'voice';
  guest.updatedAt = new Date().toISOString();
}

function retry(call) {
  call.attempts += 1;
  say(call, call.attempts >= 2 ? 'fallback' : 'repeat');
}

function propose(call, value) {
  call.proposed = value;
  call.state = 'confirmation';
  say(call, 'confirm', value);
}

function preview(event, guest, call) {
  guest.preview = [`${guest.name} · ${event.title}`, lines[call.language].venue(event), event.mapUrl].filter(Boolean).join('\n');
  say(call, 'preview');
}

export function respond(event, guest, call, { text = '', action, language }) {
  if (call.state === 'closing') throw new Error('Start a new call to continue.');
  if (action === 'language') {
    call.language = language;
    call.attempts = 0;
    if (call.state === 'permission') say(call, 'greeting', guest, event);
    else if (call.state === 'confirmation') say(call, 'confirm', call.proposed);
    else if (call.state === 'questions') say(call, guest.status === 'Confirmed' ? 'saved' : 'venue', guest.status === 'Confirmed' ? guest.attendees : event);
    else say(call, 'invite', event);
    return;
  }
  if (action === 'pause') {
    call.incomplete = true;
    say(call, 'interrupt');
    return;
  }
  if (action === 'resume') {
    call.incomplete = false;
    return;
  }
  if (call.incomplete) throw new Error('Resume this call before replying.');
  if (action === 'noise') {
    retry(call);
    return;
  }
  if (action === 'end') {
    call.state = 'closing';
    say(call, 'close');
    return;
  }

  call.language = detectLanguage(text, call.language);
  addTurn(call, 'guest', text);
  const value = normalize(text);
  const count = headcount(value);
  const asksVenue = venue.test(value);
  const wantsPreview = /whats\s?app|వాట్సాప్|व्हाट्सऐप|வாட்ஸ்அப்/u.test(value);
  if (/\b(opt out|stop calling|do not call|don.t call|unsubscribe)\b|ఫోన్ చేయొద్దు|कॉल मत करना|அழைக்க வேண்டாம்/u.test(value)) {
    guest.optOut = true;
    call.state = 'closing';
    say(call, 'optout');
  } else if (/\b(human follow.up|speak to a person|talk to a person)\b/u.test(value)) {
    guest.humanFollowUp = true;
    guest.updatedAt = new Date().toISOString();
    call.state = 'closing';
    say(call, 'human');
  } else if (/\b(call me|callback|call back|repu|kal karo|naalai)\b|రేపు|कल कॉल|நாளை/u.test(value)) {
    guest.callback = /\b(tomorrow|repu|kal|naalai)\b|రేపు|कल|நாளை/u.test(value) ? 'Tomorrow' : 'Requested';
    if (guest.status !== 'Confirmed') update(guest, 'Callback');
    else guest.updatedAt = new Date().toISOString();
    call.state = 'closing';
    say(call, 'callback');
  } else if (call.state === 'permission') {
    if (yes.test(value) && !no.test(value)) {
      call.attempts = 0;
      call.state = 'rsvp';
      say(call, 'invite', event);
    } else if (no.test(value)) {
      call.state = 'closing';
      say(call, 'close');
    } else retry(call);
  } else if (/\b(can.t attend|cannot attend|can not attend|won.t come|won.t attend|not coming|not attend|ralemu|raanu|raamu|nahi aa|vara mudiyadhu)\b|రాలే|రాను|नहीं आ|வர முடியாது/u.test(value)) {
    update(guest, 'Declined');
    call.state = 'questions';
    call.proposed = null;
    say(call, 'decline');
  } else if (uncertainty.test(value)) {
    update(guest, 'Pending');
    call.state = 'questions';
    call.proposed = null;
    call.reminderOffer = true;
    say(call, 'pending');
  } else if (count && (coming.test(value) || !asksVenue && !wantsPreview && call.state !== 'questions' || /\b(actually|instead|change|make it)\b/u.test(value))) {
    call.attempts = 0;
    if (asksVenue) say(call, 'venue', event);
    if (wantsPreview) preview(event, guest, call);
    propose(call, count);
  } else if (asksVenue || wantsPreview) {
    call.attempts = 0;
    if (asksVenue) say(call, 'venue', event);
    if (wantsPreview) preview(event, guest, call);
    if (call.state === 'confirmation') say(call, 'confirm', call.proposed);
  } else if (call.state === 'confirmation' && confirmation.test(value.trim())) {
    update(guest, 'Confirmed', call.proposed);
    call.state = 'questions';
    call.proposed = null;
    call.attempts = 0;
    say(call, 'saved', guest.attendees);
  } else if (call.state === 'confirmation' && no.test(value)) {
    call.proposed = null;
    call.state = 'rsvp';
    say(call, 'count');
  } else if (call.state === 'rsvp' && (yes.test(value) || coming.test(value))) {
    say(call, 'count');
  } else if (call.state === 'rsvp' && no.test(value)) {
    update(guest, 'Declined');
    call.state = 'questions';
    say(call, 'decline');
  } else if (call.state === 'questions' && call.reminderOffer && yes.test(value) && !no.test(value)) {
    call.reminderOffer = false;
    guest.reminder = true;
    guest.updatedAt = new Date().toISOString();
    say(call, 'reminder');
  } else if (call.state === 'questions' && (no.test(value) || /\b(thanks|thank you|goodbye|bye)\b/u.test(value))) {
    call.state = 'closing';
    say(call, 'close');
  } else retry(call);
}
