// Slide tools for "AI Storytelling for students". No network, no storage.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const press = (list, b) => list.forEach(x => x.setAttribute('aria-pressed', x === b));
  const val = id => $('#' + id).value.trim();
  const num = n => String(Math.round(n * 10) / 10);
  let mt; addEventListener('mousemove', () => { document.body.classList.add('moving'); clearTimeout(mt); mt = setTimeout(() => document.body.classList.remove('moving'), 1800); });

  // tabs -> panes
  $$('[data-exp]').forEach(w => {
    const bs = $$('.tabs button', w), ps = $$('.panes>*', w);
    const pick = i => { press(bs, bs[i]); ps.forEach((p, k) => p.classList.toggle('on', k === i)); };
    bs.forEach((b, i) => b.addEventListener('click', () => pick(i))); pick(0);
  });

  $('#guess').addEventListener('input', e => { $('#guess-out').textContent = e.target.value; });

  // prompt builders
  const live = (ids, out, fn) => { const d = () => { $('#' + out).textContent = fn(); }; ids.forEach(i => $('#' + i).addEventListener('input', d)); d(); };
  live(['sp1', 'sp2', 'sp3', 'sp4', 'sp5', 'sp6'], 'spine-out', () =>
`הסיפור:
- לפני: ${val('sp1')}
- הכאב: ${val('sp2')}
- הרגע: ${val('sp3')}
- הפעולה: ${val('sp4')}
- הגילוי: ${val('sp5')}
- אחרי: ${val('sp6')}

המשימה: כתוב תסריט של עד 180 מילים, לפי השדות האלה ובסדר הזה.
גבולות: בלי עובדה שלא מופיעה כאן. חסר פרט? כתוב [חסר].
מבחן: בשורה הראשונה יש אדם, מקום ושעה.
פלט: טבלה עם מספר סצנה, מה רואים ומה שומעים.`);
  live(['dc-out', 'dc-who', 'dc-idea', 'dc-have', 'dc-pc'], 'dc-res', () =>
`אל תיצור את התוצר. פרק אותו למשימות.

התוצר: ${val('dc-out')}.
המשתמש והרגע: ${val('dc-who')}.
הרעיון: ${val('dc-idea')}.
מה כבר יש: ${val('dc-have')}.
המחשב: ${val('dc-pc')}.

החזר טבלה. לכל משימה:
1. קלט, ומאיזו משימה הוא מגיע
2. פלט, כשם של קובץ
3. מבחן קבלה שאפשר לענות עליו בכן או לא
4. מבצע: אני, מודל בענן, מודל במחשב או קוד
5. תנאי עצירה

אחרי הטבלה כתוב: מה אפשר לעשות במקביל, מה המסלול הארוך, ואיפה כדאי להציב שער לפני השלב היקר ביותר.
עד 12 משימות. אם שתיים משתנות תמיד יחד, אחד אותן.
לפני שאתה מתחיל, שאל אותי עד שלוש שאלות.`);
  live(['cb-name', 'cb-look', 'cb-style', 'cb-never', 'cb-voice'], 'cb-out', () =>
`דף הקשר לסיפור
לצרף לכל משימה, בלי לשנות.

דמות: ${val('cb-name')}
מראה: ${val('cb-look')}
סגנון: ${val('cb-style')}
קבוע תמיד: ${val('cb-never')}
קול הטקסט: ${val('cb-voice')}

כללים:
- אם המשימה סותרת את הדף, עצור ושאל.
- לא להוסיף דמות, מותג או טקסט בתמונה.
- בסוף: כתוב לכל סעיף אם הוא נשמר.`);
  live(['sh-who', 'sh-act', 'sh-cam', 'sh-keep', 'sh-fail'], 'sh-out', () =>
`משימה: שוט אחד, 5 שניות.
קלט: דף ההקשר, ותמונת פתיחה שאושרה.

בתמונה: ${val('sh-who')}.
פעולה, אחת בלבד: ${val('sh-act')}.
מצלמה: ${val('sh-cam')}.
נשאר בתמונה עד השנייה האחרונה: ${val('sh-keep')}.

נפסל אם: ${val('sh-fail')}.
עצירה: אחרי שלושה ניסיונות חוזרים לתמונת הפתיחה.`);

  // task map: id, name, icon, x%, y%, depends on, input, output, test, who
  const T = [
    ['idea', 'רעיון', 'bulb', 92, 50, [], 'ריאיון עם משתמש', 'משפט אחד', 'אפשר לומר אותו בנשימה אחת', 'אני'],
    ['script', 'תסריט', 'pen', 75.5, 26, ['idea'], 'המשפט ושלד הסיפור', 'תסריט של עד 180 מילים', 'נפתח באדם, במקום ובשעה', 'מודל בענן, ואני עורך'],
    ['style', 'דף הקשר', 'palette', 75.5, 76, ['idea'], 'הדמות והסגנון', 'דף אחד', 'אדם אחר מצייר לפיו אותה דמות', 'אני'],
    ['board', 'לוח סצנות', 'clipboard', 59, 42, ['script'], 'התסריט', 'טבלה עם 18 שורות', 'כל סצנה מקדמת את הסיפור', 'מודל בענן, ואני מוחק'],
    ['voice', 'קריינות', 'mic', 59, 10, ['script'], 'התסריט, מנוקד', 'שישה קובצי קול', 'תמלול חוזר זהה לתסריט', 'מודל במחשב שלי'],
    ['demo', 'צילום המוצר', 'laptop', 42, 90, ['board'], 'סצנות המסך', 'הקלטת מסך', 'פעולה אמיתית, בלי פרטים אישיים', 'אני'],
    ['image', 'תמונות', 'image', 42, 60, ['board', 'style'], 'שורה מהלוח, ודף ההקשר', '18 תמונות', 'אותה דמות, אותו תיק צהוב', 'מודל בענן, במקביל'],
    ['music', 'מוזיקה', 'music', 42, 27, ['board'], 'מצב הרוח של כל סצנה', 'קובץ מוזיקה', 'יש רישיון, ויש רגע של שקט', 'מודל בענן או ספרייה'],
    ['motion', 'תנועה', 'play', 25, 60, ['image'], 'תמונות שאושרו', '18 שוטים', 'דבר לא נעלם עד הפריים האחרון', 'מודל וידאו'],
    ['edit', 'עריכה', 'scissors', 8, 38, ['voice', 'demo', 'music', 'motion'], 'כל הקבצים', 'הסרטון', 'עד 90 שניות, עם כתוביות', 'קוד או עורך וידאו'],
    ['test', 'צופים', 'users', 8, 84, ['edit'], 'הסרטון', 'שלושה משפטים', 'כולם הבינו אותו רעיון', 'שלושה אנשים']
  ];
  const map = $('#map'), out = $('#map-out'), by = Object.fromEntries(T.map(t => [t[0], t]));
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
  T.forEach(t => t[5].forEach(d => {
    const a = by[d], p = document.createElementNS(NS, 'path'), m = (a[3] + t[3]) / 2;
    p.setAttribute('class', 'e'); p.setAttribute('d', `M${a[3]},${a[4]} C${m},${a[4]} ${m},${t[4]} ${t[3]},${t[4]}`); p.setAttribute('vector-effect', 'non-scaling-stroke');
    p.dataset.a = d; p.dataset.b = t[0]; svg.append(p);
  }));
  map.append(svg);
  const nodes = {}; let sel = 'script', mode = 'blast';
  T.forEach(t => {
    const b = el('button', 'tn'), i = el('i'); b.type = 'button'; i.dataset.g = t[2]; b.append(i, el('span', '', t[1])); b.style.left = t[3] + '%'; b.style.top = t[4] + '%';
    b.addEventListener('click', () => { sel = t[0]; if (mode !== 'blast') { mode = 'blast'; press($$('#map-mode button'), $('#map-mode button')); } draw(); });
    nodes[t[0]] = b; map.append(b);
  });
  if (window.fillGlyphs) window.fillGlyphs(map);
  const level = id => { const d = by[id][5]; return d.length ? 1 + Math.max(...d.map(level)) : 0; };
  const down = id => { const s = new Set(), go = x => T.forEach(t => { if (t[5].includes(x) && !s.has(t[0])) { s.add(t[0]); go(t[0]); } }); go(id); return s; };
  const crit = (() => { let id = T.map(t => t[0]).sort((a, b) => level(b) - level(a))[0]; const p = [id]; while (by[id][5].length) { id = [...by[id][5]].sort((a, b) => level(b) - level(a))[0]; p.unshift(id); } return p; })();
  const LC = ['#0a1628', '#0876c9', '#0f857e', '#7650b4', '#c2491a', '#c9405f', '#1d8a5b'];
  function draw() {
    const d = down(sel), t = by[sel]; out.replaceChildren();
    T.forEach(([id]) => {
      const n = nodes[id]; n.className = 'tn'; n.style.removeProperty('--k'); n.setAttribute('aria-pressed', mode === 'blast' && id === sel);
      if (mode === 'blast') n.classList.add(id === sel ? 'sel' : d.has(id) ? 'hit' : 'dim');
      if (mode === 'par') { n.classList.add('lv'); n.style.setProperty('--k', LC[level(id)]); }
      if (mode === 'crit') n.classList.add(crit.includes(id) ? 'hit' : 'dim');
    });
    $$('path.e', svg).forEach(p => {
      const a = p.dataset.a, b = p.dataset.b, k = crit.indexOf(a);
      p.classList.toggle('on', mode === 'blast' ? (a === sel || d.has(a)) : mode === 'crit' && k >= 0 && crit[k + 1] === b);
    });
    if (mode === 'par') { out.append(el('h3', '', `${T.length} משימות, ${crit.length} גלים`), el('p', '', 'משימות באותו צבע לא מחכות זו לזו, ואפשר להתחיל אותן יחד.'), el('p', 'why2', 'בענן מריצים אותן ביחד. במחשב אחד, מודלים כבדים עובדים בתור.')); return; }
    if (mode === 'crit') { out.append(el('h3', '', 'המסלול הארוך'), el('p', '', crit.map(i => by[i][1]).join(' ← ')), el('p', 'why2', `${crit.length} צעדים שקורים בזה אחר זה. קיצור של הקריינות לא יקרב את ההגשה. קיצור של התמונות כן.`), el('p', 'small', 'כאן סופרים צעדים. בפרויקט אמיתי סוכמים זמן.')); return; }
    const dl = el('dl'); [['קלט', t[6]], ['פלט', t[7]], ['מבחן', t[8]], ['מבצע', t[9]]].forEach(([a, b]) => dl.append(el('dt', '', a), el('dd', '', b)));
    out.append(el('h3', '', t[1]), dl, el('div', 'bignum', String(d.size)), el('p', '', d.size === 1 ? 'משימה אחת חוזרת אם משנים את זו' : d.size ? 'משימות חוזרות אם משנים את זו' : 'אין מה להפיק מחדש. כאן רק לומדים.'));
  }
  $$('#map-mode button').forEach(b => b.addEventListener('click', () => { press($$('#map-mode button'), b); mode = b.dataset.v; draw(); })); draw();

  // gate calculator
  const gate = () => {
    const n = +$('#g-n').value, p = +$('#g-p').value, m = +$('#g-m').value, bad = Math.round(n * p / 100);
    $('#g-no').textContent = n; $('#g-po').textContent = p + '%'; $('#g-mo').textContent = m;
    const all = (n + bad) * m, ok = n * m, box = $('#gate-out'); box.replaceChildren();
    [['בלי שער: מנפישים הכול, ואז שוב את הפגומים', all, '#e0632a'], ['עם שער: מתקנים תמונות, ואז מנפישים', ok, '#0f857e']].forEach(([t, v, c]) => {
      const d = el('div', '', t), i = el('i', 'bar'); i.style.setProperty('--k', c); i.style.width = v / all * 100 + '%'; d.append(el('br'), el('b', '', v + ' דקות'), i); box.append(d);
    });
    box.append(el('div', 'why2', bad ? `השער חוסך ${bad * m} דקות של מחשב, על ${bad} תמונות פגומות.` : 'אין תמונות פגומות, והשער לא חסך דבר.'));
  };
  ['g-n', 'g-p', 'g-m'].forEach(i => $('#' + i).addEventListener('input', gate)); gate();

  // before / after
  const BA = [
    ['e07_s21', 'האוזנייה', 'הוא משאיר את האוזנייה על השולחן ומושך לאט את היד.', 'האצבעות נסגרו עליה, והיא נעלמה בתוך היד.', 'ציירנו גם את סוף השוט: האוזנייה נשארת על השולחן.'],
    ['e03_s19', 'הבת בדלת', 'הוא מסתכל על השפופרת, ומרים את העיניים אל האור.', 'המצלמה התקרבה לאב, והבת שעמדה בדלת נעלמה.', 'נוסף שדה: הבת עומדת בפתח כל הזמן, עם הקופסה בידיים.'],
    ['e05_s08', 'הרחפן', 'הרחפן עומד על הקרקע, והמדחפים מאטים עד לעצירה.', 'המדחפים האטו, ואז נעלמו. נשאר אחד.', 'נוסף שדה: ארבעת המדחפים נשארים במקומם.'],
    ['e06_s18', 'המכחול', 'הוא לוקח את המכחול ומסתכל על הבד הריק.', 'קצה המכחול התחיל לזהור. לא ביקשנו קסם.', 'נוסף תנאי: מכחול יבש, בלי זוהר ובלי ניצוצות.'],
    ['e01_s02', 'הניירות', 'ערימת הניירות קורסת על השולחן.', 'הניירות התאחדו לשמיכה אחת, שכיסתה אותו עד הצוואר.', 'נוסף תנאי: דפים נפרדים, שלא מתאחדים לגוש.']
  ];
  const ba = $('#ba'), range = $('input', ba), cut = () => ba.style.setProperty('--cut', (100 - range.value) + '%'); range.addEventListener('input', cut);
  const M = window.__m || (p => p);
  const drawBa = i => {
    const b = BA[i], x = $('.before', ba), y = $('.after', ba);
    x.src = M(`media/shots/${b[0]}-first.webp`); x.alt = 'ניסיון ראשון: ' + b[3]; y.src = M(`media/shots/${b[0]}-final.webp`); y.alt = 'הגרסה בסרט: ' + b[4];
    $('#ba-text').replaceChildren(...[['a', 'מה ביקשתי', b[2]], ['g', 'מה קיבלתי', b[3]], ['d', 'מה השתנה בחוזה', b[4]]].map(([c, h, t]) => { const d = el('div', c); d.append(el('b', '', h), t); return d; }));
    range.value = 50; cut();
  };
  BA.forEach((b, i) => { const c = el('button', 'chip', b[1]); c.setAttribute('aria-pressed', i === 0); c.addEventListener('click', () => { press($$('button', $('#ba-pick')), c); drawBa(i); }); $('#ba-pick').append(c); }); drawBa(0);

  // routing game
  const box = $('#route'), acts = [
    ['לבחור איזה רגע פותח את הסרטון', 'me', 'מודל יציע עשרה רגעים סבירים. רק אתם יודעים איזה מהם קרה באמת.'],
    ['להפיק קריינות מדגימת הקול שלכם', 'local', 'הדגימה אישית, וצריך הרבה ניסיונות. שתי סיבות טובות להישאר במחשב.'],
    ['לחבר 18 שוטים, קול וכתוביות לפי טבלה', 'code', 'פעולה מדויקת שחוזרת. קוד עושה אותה זהה בכל פעם. מודל יכול לכתוב את הקוד.'],
    ['לצייר 18 תמונות פתיחה באותו סגנון', 'cloud', 'אין כאן חומר אישי, האיכות חשובה, ואפשר לעבוד במקביל.'],
    ['לתמלל ריאיון עם משתמש אמיתי', 'local', 'יש כאן קול ופרטים של אדם אחר. קיים מודל תמלול פתוח בעברית שרץ במחשב.'],
    ['לבדוק שהסרטון לא עובר 90 שניות', 'code', 'פקודה אחת מודדת אורך במדויק. אין סיבה לבקש ממודל שפה לנחש.'],
    ['לחפש בתסריט משפטים שכל אחד היה יכול לכתוב', 'cloud', 'כאן מודל חזק עוזר, אם נותנים לו קריטריון. את המחיקה עושים לבד.'],
    ['להחליט שהסרטון מוכן', 'me', 'אפשר לאסוף ציונים מכולם. את החתימה לא מאצילים.']];
  let qi = 0;
  const show = () => { $('small', box).textContent = 'משימה ' + (qi + 1); $('.permcard b', box).textContent = acts[qi][0]; $('.note2', box).textContent = 'הצביעו ביחד, ואז לחצו.'; $$('.btn', box).forEach(b => b.classList.remove('best')); };
  $$('[data-a]', box).forEach(b => b.addEventListener('click', () => { const a = acts[qi]; $$('.btn', box).forEach(x => x.classList.toggle('best', x.dataset.a === a[1])); $('.note2', box).textContent = (b.dataset.a === a[1] ? 'גם אנחנו חושבים כך. ' : 'אנחנו היינו בוחרים אחרת. ') + a[2]; }));
  $('[data-next]', box).addEventListener('click', () => { qi = (qi + 1) % acts.length; show(); }); show();

  // memory calculator
  const on = id => $(`#${id} [aria-pressed=true]`);
  const mem = () => {
    const p = +on('m-model').dataset.p, b = +on('m-bits').dataset.b, r = +on('m-ram').dataset.r, w = p * b, k = w / r;
    const v = k <= .5 ? ['המשקולות נכנסות בנוחות', ''] : k <= .75 ? ['צפוף. סוגרים את כל השאר', 'mid'] : ['לא נכנס', 'no'];
    $('.ram').className = 'ram ' + v[1]; $('.ram i').style.width = Math.min(100, k * 100) + '%';
    const o = $('#mem-out'), big = el('div', 'bignum'), n = el('bdi', '', num(w) + 'GB'), f = el('bdi', '', `${p < 1 ? num(p * 1000) + 'M' : p + 'B'} × ${b} = ${num(w)}GB`), s = el('p');
    n.dir = f.dir = 'ltr'; big.append(n); s.append(f, ' למשקולות בלבד.');
    o.replaceChildren(big, el('h3', '', v[0]), s, el('p', 'why2', p === .8 && b === 4 ? 'אצלי המודל הזה הגיע בזמן עבודה לשיא של 7.8 עד 16GB, לפי אורך המשפט. עד פי חמישה מהמשקולות.' : 'בזמן עבודה צריך יותר: ההקשר, המטמון ומערכת ההפעלה.'));
  };
  ['m-model', 'm-bits', 'm-ram'].forEach(i => window.chips($('#' + i), mem)); mem();

  // memory chart: measured peaks, GB by seconds of speech
  (() => {
    const A = [[2, 11], [7.5, 20], [9, 25]], B = [[2, 7.8], [10, 11.6], [15, 14.3]], X = s => 70 + s * 38, Y = g => 400 - g * 12;
    const line = (P, c, below) => `<polyline points="${P.map(p => X(p[0]) + ',' + Y(p[1])).join(' ')}" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` + P.map((p, i) => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="9" fill="${c}"/><text x="${X(p[0])}" y="${Y(p[1]) + (below ? 36 : -18)}" text-anchor="middle" direction="ltr" style="font-weight:700;fill:${c}">${!below && i === 2 ? '25+' : p[1]}</text>`).join('');
    $('#memchart').innerHTML = `<svg viewBox="0 0 700 470" role="img" aria-label="שיא הזיכרון בג׳יגה־בייט לפי אורך הדיבור. לפני התיקון: 11, 20 ומעל 25, ב־2, 7.5 ו־9 שניות. אחרי התיקון: 7.8, 11.6 ו־14.3, ב־2, 10 ו־15 שניות">${[0, 10, 20, 30].map(g => `<path d="M70 ${Y(g)}H670" stroke="#dce6f2" stroke-width="2"/><text x="58" y="${Y(g) + 7}" text-anchor="end" direction="ltr">${g}</text>`).join('')}${[0, 5, 10, 15].map(s => `<text x="${X(s)}" y="432" text-anchor="middle">${s}</text>`).join('')}<text x="370" y="463" text-anchor="middle">שניות של דיבור</text><text x="370" y="24" text-anchor="middle">שיא זיכרון, GB</text>${line(A, '#c2491a')}${line(B, '#0c625d', true)}<text x="${X(9) + 40}" y="${Y(25) + 7}" text-anchor="end" style="fill:#c2491a;font-weight:700">לפני התיקון</text><text x="${X(15)}" y="${Y(14.3) - 20}" text-anchor="middle" style="fill:#0c625d;font-weight:700">אחרי התיקון</text></svg>`;
  })();

  // audio: one player for all buttons, stops when the slide changes
  const au = new Audio(); au.preload = 'none'; let cur = null;
  const stop = () => { au.pause(); if (cur) { const t = cur.closest('.take'); if (t) t.classList.remove('playing'); } cur = null; };
  $$('[data-audio]').forEach(b => b.addEventListener('click', () => { const same = cur === b; stop(); if (same) return; cur = b; au.src = M(b.dataset.audio); const t = b.closest('.take'); if (t) t.classList.add('playing'); au.play().catch(stop); }));
  au.addEventListener('ended', stop); document.addEventListener('slide:enter', stop);
})();
