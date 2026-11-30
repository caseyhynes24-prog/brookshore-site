// Draft chat assistant for Brookshore Apartments.
// Answers from a fixed list of facts. The production version will be the Chancellor assistant.
// Fair housing: it describes the property only. It never describes who lives here or who "should".
(function () {
  const PHONE = '541-926-0574';
  const LISTINGS = '#available';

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
    { keys: ['apply', 'application', 'qualif', 'criteria', 'credit', 'income', 'screen'],
      text: 'You can apply online from any listing under <a href="#available">Available now</a>. Our <a href="docs/rental-criteria.pdf" target="_blank" rel="noopener">rental criteria</a> list exactly what we review.' },
    { keys: ['bedroom', 'floor plan', 'size', 'sq', 'square', 'layout', 'townhome', 'townhouse', 'loft'],
      text: 'We have four layouts: 1-bedroom loft (580 sq ft), 2-bedroom loft (820 sq ft), 2-bedroom townhome with 1.5 baths (800 sq ft) and 3-bedroom townhome with 1.5 baths (1,200 sq ft). See <a href="#floor-plans">Floor plans</a>.' },
    { keys: ['amenit', 'gym', 'fitness', 'pool', 'basketball', 'bbq', 'kinder'],
      text: 'The community has a remodeled fitness room and community center, a basketball court, picnic tables and BBQs, and it\'s right next to Kinder Park and the Periwinkle Creek bike path.' },
    { keys: ['where', 'address', 'location', 'locat', 'direction', 'near', 'bus', 'mall'],
      text: 'We\'re at 1539 15th Ave SE, Albany, OR 97322: half a block from Heritage Mall, on Albany bus routes, and next to Kinder Park.' },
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
  const starters = ['What\'s available?', 'How much is rent?', 'Are pets allowed?', 'What utilities are included?', 'Schedule a tour'];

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
      const s = a.keys.filter(k => k.length <= 2 ? new RegExp('\\b' + k + '\\b').test(t) : t.includes(k)).length;
      if (s > score) { score = s; best = a; }
    }
    return best ? best.text : fallback;
  }

  function ask(q) {
    if (!q.trim()) return;
    add(q, 'me');
    setTimeout(() => add(reply(q), 'bot'), 250);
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
