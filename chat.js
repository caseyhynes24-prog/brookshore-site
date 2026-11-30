// Draft chat assistant for Brookshore Apartments.
// Answers from a fixed list of facts. The production version will be the Chancellor assistant.
// Fair housing: it describes the property only. It never describes who lives here or who "should".
(function () {
  const PHONE = '541-926-0574';
  const LISTINGS = '#available';
  // AppFolio's application starts from a specific listing; this page lists every open home with an Apply Now button.
  const APPLY = 'https://albany.appfolio.com/listings';

  const answers = [
    { keys: ['rent', 'price', 'cost', 'how much', 'afford'],
      text: `Rents depend on the floor plan and the home. Recent listings were $1,610 for a 2-bedroom loft and $1,675 for a new 2-bedroom townhome. Current prices for every open home are under <a href="${LISTINGS}">Available now</a>.` },
    { keys: ['available', 'vacan', 'move in', 'move-in'],
      text: `Every home that's open right now is listed under <a href="${LISTINGS}">Available now</a>, with its move-in date. That list updates automatically.` },
    { keys: ['pet', 'dog', 'cat', 'animal'],
      text: 'Yes, we\'re pet-friendly. Pets need to be under 40 lbs and over 1 year old, with a $400 deposit and $25/month per pet. Assistance animals are not pets and are not charged pet fees or held to pet limits.' },
    { keys: ['utilit', 'water', 'sewer', 'garbage', 'trash', 'electric', 'power'],
      text: 'Water, sewer and garbage are included in your rent. For other utilities, the office can tell you what to set up.' },
    { keys: ['lease', 'month to month', 'month-to-month', 'contract', 'term'],
      text: 'Leases are month-to-month. No long-term lease is required.' },
    { keys: ['washer', 'dryer', 'laundry', 'w/d'],
      text: 'Some homes have washer/dryer hookups, and some current listings include a washer and dryer. There are also two remodeled, secure laundry rooms on site with coinless machines.' },
    { keys: ['tour', 'see', 'visit', 'show', 'view'],
      text: `Happy to show you around. Pick a home under <a href="${LISTINGS}">Available now</a> and choose "Ask about it," or call or text ${PHONE}.` },
    { keys: ['apply', 'application', 'applying'],
      text: `Here's the application: <a href="${APPLY}" target="_blank" rel="noopener">Start your application</a>. Pick the home you want and tap <b>Apply Now</b>; the application fee is $55. It helps to read our <a href="docs/rental-criteria.pdf" target="_blank" rel="noopener">rental criteria</a> first.` },
    { keys: ['qualif', 'criteria', 'credit', 'income', 'screen', 'requirement'],
      text: 'Our <a href="docs/rental-criteria.pdf" target="_blank" rel="noopener">rental criteria</a> list exactly what we review, including income, rental history and credit. When you\'re ready, <a href="' + 'https://albany.appfolio.com/listings' + '" target="_blank" rel="noopener">start your application</a>.' },
    { keys: ['above', 'below', 'upstairs', 'downstairs', 'noise', 'noisy', 'yard', 'condo', 'private'],
      text: 'Brookshore was built as condos, so nobody lives above or below you, and every home has its own yard.' },
    { keys: ['grocery', 'groceries', 'safeway', 'fred meyer', 'costco', 'target', 'store', 'shopping', 'chipotle', 'starbucks', 'gym', 'planet fitness', 'nearby', 'close to', 'theater', 'movie', 'urgent care', 'clinic', 'hospital', "lowe's", 'lowes'],
      text: 'Lots is close by: Planet Fitness and the Samaritan Walk-In Clinic (0.3 mi), Safeway, Chipotle and Starbucks (0.4 mi), Heritage Mall (0.5 mi), Target (0.6 mi), Fred Meyer and Regal movie theater (0.8 mi), Lowe\'s (1.0 mi) and Costco (1.5 mi). See the full list under <a href="#neighborhood">Location</a>.' },
    { keys: ['bedroom', 'floor plan', 'size', 'sq', 'square', 'layout', 'townhome', 'townhouse', 'loft'],
      text: 'We have four layouts: 1-bedroom loft (580 sq ft), 2-bedroom loft (820 sq ft), 2-bedroom townhome with 1.5 baths (800 sq ft) and 3-bedroom townhome with 1.5 baths (1,200 sq ft). See <a href="#floor-plans">Floor plans</a>.' },
    { keys: ['amenit', 'gym', 'fitness', 'pool', 'basketball', 'bbq', 'kinder'],
      text: 'The community has a remodeled fitness room and community center, a basketball court, picnic tables and BBQs, and it\'s right next to Kinder Park and the Periwinkle Creek bike path.' },
    { keys: ['where', 'address', 'location', 'locat', 'direction', 'near', 'bus', 'mall'],
      text: 'We\'re at 1539 15th Ave SE, Albany, OR 97322: next to Kinder Park, 0.5 mi from Heritage Mall, and on Albany bus routes. See the map under <a href="#neighborhood">Location</a>.' },
    { keys: ['pay rent', 'portal', 'maintenance', 'repair', 'resident'],
      text: 'Residents can pay rent and submit maintenance requests in the <a href="https://albany.appfolio.com/connect" target="_blank" rel="noopener">resident portal</a>. For an emergency repair, call the office.' },
    { keys: ['safe', 'crime', 'school', 'kids', 'family', 'families', 'student', 'senior', 'quiet', 'neighbors', 'who lives'],
      text: `I can only speak to the property itself, not to who lives here or what a neighborhood is like for a particular group. For crime or school information, public sources like the Albany Police Department and Greater Albany Public Schools are the best place to look. Anything else about the homes, I'm glad to help, or call ${PHONE}.` },
    { keys: ['hours', 'open', 'close', 'office', 'weekend', 'saturday', 'sunday'],
      text: `The leasing office is open Monday to Thursday 9 am–4 pm and Friday 9 am–3 pm, closed weekends. Call or text ${PHONE}.` },
    { keys: ['hi', 'hello', 'hey'],
      text: 'Hi! Ask me about rent, availability, pets, utilities or tours.' },
  ];

  const fallback = `I don't have that answer here. The office can help: call or text ${PHONE}, or email <a href="mailto:office@brookshoreapartments.com">office@brookshoreapartments.com</a>.`;
  const starters = ['What\'s available?', 'How do I apply?', 'How much is rent?', 'Are pets allowed?', 'What\'s nearby?', 'Schedule a tour'];

  const panel = document.getElementById('chat-panel');
  const launch = document.getElementById('chat-launch');
  const log = document.getElementById('chat-log');
  const chips = document.getElementById('chat-chips');
  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input');
  let started = false;

  function add(html, who) {
    const el = document.createElement('div');
    el.className = 'msg ' + who;
    if (who === 'me') el.textContent = html; else el.innerHTML = html;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    el.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', () => toggle(false)));
  }

  function reply(q) {
    const t = q.toLowerCase();
    let best = null, score = 0;
    for (const a of answers) {
      // Score by matched keyword length so a specific word ("costco") beats a shorter one it contains ("cost").
      const s = a.keys.filter(k => k.length <= 2 ? new RegExp('\\b' + k + '\\b').test(t) : t.includes(k)).reduce((n, k) => n + k.length, 0);
      if (s > score) { score = s; best = a; }
    }
    return best ? best.text : fallback;
  }

  // AI answers come from the chat server when it's configured (window.BROOKSHORE_CHAT_API in index.html).
  // If it's not set, slow, or down, the set answers above are used instead.
  const CHAT_API = window.BROOKSHORE_CHAT_API || '';
  const history = [];

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function linkify(text) {
    return escapeHtml(text)
      .replace(/https:\/\/[^\s<]+[^\s<.,;:!?)]/g, u => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`)
      .replace(/\n/g, '<br>');
  }

  async function askServer() {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 25000);
    try {
      const r = await fetch(CHAT_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history.slice(-12) }),
        signal: ctrl.signal,
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok && !data.reply) throw new Error('chat server ' + r.status);
      return data.reply;
    } finally {
      clearTimeout(timer);
    }
  }

  let busy = false;
  async function ask(q) {
    q = q.trim();
    if (!q || busy) return;
    add(q, 'me');
    history.push({ role: 'user', content: q });
    if (!CHAT_API) {
      setTimeout(() => add(reply(q), 'bot'), 250);
      return;
    }
    busy = true;
    const typing = document.createElement('div');
    typing.className = 'msg bot typing';
    typing.textContent = 'Typing…';
    log.appendChild(typing);
    log.scrollTop = log.scrollHeight;
    try {
      const text = await askServer();
      typing.remove();
      add(linkify(text), 'bot');
      history.push({ role: 'assistant', content: text });
    } catch (e) {
      typing.remove();
      add(reply(q), 'bot');
      history.pop();
    } finally {
      busy = false;
    }
  }

  function toggle(open) {
    panel.hidden = !open;
    launch.setAttribute('aria-expanded', String(open));
    if (open && !started) {
      started = true;
      add('Hi! I can answer questions about Brookshore Apartments. What would you like to know?', 'bot');
      starters.forEach(s => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = s;
        b.addEventListener('click', () => ask(s));
        chips.appendChild(b);
      });
    }
    if (open) input.focus();
  }

  launch.addEventListener('click', () => toggle(panel.hidden));
  document.getElementById('chat-close').addEventListener('click', () => toggle(false));
  form.addEventListener('submit', e => { e.preventDefault(); ask(input.value); input.value = ''; });
})();
