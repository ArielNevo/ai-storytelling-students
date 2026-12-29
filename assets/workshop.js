// Task map builder for the exercise. Everything stays in this browser.
(() => {
  const $ = id => document.getElementById(id), KEY = 'ai-storytelling-students-map', F = ['out-type', 'who', 'moment', 'idea'];
  const WHO = ['אני', 'מודל בענן', 'מודל במחשב', 'קוד', 'לא צריך'];
  const T = ['תסריט', 'דף הקשר: דמות וסגנון', 'לוח סצנות', 'תמונות', 'צילום המוצר עצמו', 'קריינות', 'עריכה', 'בדיקה עם צופים'];
  const EX = { f: ['סרטון של עד 90 שניות', 'נועה, סטודנטית שעובדת במלצרות', 'יום שלישי, 23:40, בקופה. הכרטיס נדחה', 'הכלי מראה לאן הכסף הולך לפני שהוא נגמר'],
    t: [[1, 'נפתח באדם, במקום ובשעה. עד 180 מילים'], [0, 'אדם אחר מצייר לפיו אותה דמות'], [1, 'כל סצנה מקדמת את הסיפור'], [1, 'התיק הצהוב מופיע בכל תמונה'], [0, 'רואים פעולה אמיתית, בלי פרטים אישיים'], [2, 'תמלול חוזר זהה לתסריט'], [3, 'עד 90 שניות, עם כתוביות'], [0, 'שלושה צופים מסכמים אותו רעיון']] };
  const el = (t, a = {}, x) => { const e = document.createElement(t); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); if (x) e.textContent = x; return e; };
  T.forEach((n, i) => {
    const d = el('div', { class: 'task', role: 'group', 'aria-label': n }), s = el('select', { id: 'w' + i, 'aria-label': 'מי מבצע: ' + n });
    WHO.forEach(w => s.append(el('option', {}, w)));
    const h = el('div', { class: 'field' }), l = el('label', { for: 'c' + i }, 'המבחן'), c = el('textarea', { id: 'c' + i, rows: '1' });
    h.append(l, c); d.append(el('b', {}, `${i + 1}. ${n}`), s, h); $('tasks').append(d);
    s.addEventListener('change', draw); c.addEventListener('input', draw);
  });
  function read() { return { f: F.map(i => $(i).value.trim()), t: T.map((_, i) => [$('w' + i).selectedIndex, $('c' + i).value.trim()]) }; }
  function draw() {
    const v = read(), on = v.t.map((x, i) => [i, ...x]).filter(x => x[1] !== 4), miss = on.filter(x => !x[2]);
    T.forEach((_, i) => { $('c' + i).closest('.task').classList.toggle('off', v.t[i][0] === 4); });
    $('gap').textContent = miss.length ? `עוד ${miss.length === 1 ? 'משימה אחת' : miss.length + ' משימות'} בלי מבחן: ${miss.map(x => T[x[0]]).join(', ')}.` : 'לכל משימה יש מבחן. עכשיו להחליף עם מישהו.';
    $('out').textContent = `התוצר: ${v.f[0]}\nהמשתמש: ${v.f[1] || '[חסר]'}\nהרגע: ${v.f[2] || '[חסר]'}\nהרעיון: ${v.f[3] || '[חסר]'}\n\nהמשימות:\n` + on.map((x, k) => `${k + 1}. ${T[x[0]]} | מבצע: ${WHO[x[1]]} | מבחן: ${x[2] || '[חסר]'}`).join('\n') +
      '\n\nאל תיצור את התוצר. עבור על המפה ואמור לי:\n- איזו משימה גדולה מדי, ואיך לחלק אותה.\n- איזה מבחן אי אפשר להריץ, ואיך לנסח אותו מחדש.\n- מה אפשר לעשות במקביל, ואיפה כדאי לעצור לבדיקה לפני שלב יקר.\nאחר כך חכה לאישור שלי.';
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {}
  }
  const set = v => { F.forEach((i, k) => { if (v.f && v.f[k]) $(i).value = v.f[k]; else if (k) $(i).value = ''; }); T.forEach((_, i) => { const x = (v.t && v.t[i]) || [0, '']; $('w' + i).selectedIndex = x[0]; $('c' + i).value = x[1]; }); draw(); };
  F.forEach(i => $(i).addEventListener('input', draw));
  const dirty = () => { const v = read(); return v.f.slice(1).some(Boolean) || v.t.some(x => x[1]); };
  $('ex').addEventListener('click', () => { if (!dirty() || confirm('להחליף את מה שכתבתם בדוגמה?')) set(EX); });
  $('clear').addEventListener('click', () => { if (confirm('למחוק את מה שכתבתם?')) set({}); });
  $('copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('out').textContent); $('copied').textContent = 'הועתק'; }
    catch { getSelection().selectAllChildren($('out')); $('copied').textContent = 'הטקסט סומן. העתיקו ידנית.'; }
    $('copied').hidden = false; setTimeout(() => { $('copied').hidden = true; }, 2500);
  });
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  set(saved);
})();
