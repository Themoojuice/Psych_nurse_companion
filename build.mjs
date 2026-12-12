// Checks every card, then writes index.html (the app) and deck.html (the printable bedside cards).
//   node build.mjs                          check all cards and build
//   node build.mjs --check cards/voices.json   check only the named cards; writes nothing
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const args = process.argv.slice(2);
const CHECK_ONLY = args.includes('--check');
const only = args.filter(a => a.endsWith('.json')).map(a => a.replace(/^.*\//, ''));

const GRADES = ['established', 'supported', 'model', 'consensus', 'speculative', 'unsourced'];
const CHECKED = ['abstract', 'full text', 'title and scope only'];
const errors = [], warnings = [];
const index = JSON.parse(readFileSync('cards/_index.json', 'utf8'));
const order = index.groups.flatMap(g => g.cards.map(c => c.id));
const planned = new Map(index.groups.flatMap(g => g.cards.map(c => [c.id, { ...c, group: g.name }])));
const cards = {};

function checkGraded(id, where, item) {
  if (!GRADES.includes(item.grade)) errors.push(`${id}: ${where} has grade "${item.grade}"`);
  if (item.grade === 'unsourced') warnings.push(`${id}: ${where} is unsourced`);
  if (item.grade !== 'unsourced' && item.grade !== 'consensus' && !(item.refs || []).length)
    errors.push(`${id}: ${where} is graded "${item.grade}" but cites nothing`);
  if (item.grade === 'consensus' && !(item.refs || []).length)
    warnings.push(`${id}: ${where} is usual practice with no reference (needs clinician sign-off)`);
}

// Words that hedge, or that make the speaker a faceless other, are not allowed on the patient card.
const PATIENT_BANNED = /\b(we|we're|we've|we'll|us|our|ours|think|thinks|thought to|believe|believed|probably|possibly|perhaps|likely|unclear|unknown|uncertain|science|scientists|researchers|studies|evidence|theory|hypothesis)\b/i;
const PATIENT_SOFT = /\b(may|might|could)\b/i;

let files = readdirSync('cards').filter(f => f.endsWith('.json') && !f.startsWith('_')).sort();
if (only.length) files = files.filter(f => only.includes(f));
if (only.length && !files.length) { console.error('ERROR no such card file: ' + only.join(', ')); process.exit(1); }

for (const f of files) {
  let c;
  try { c = JSON.parse(readFileSync(`cards/${f}`, 'utf8')); } catch (e) { errors.push(`${f}: not valid JSON (${e.message})`); continue; }
  const id = c.id;
  if (f !== `${id}.json`) errors.push(`${f}: id "${id}" does not match the file name`);
  const p = planned.get(id);
  if (!p) errors.push(`${id}: not listed in cards/_index.json`);
  else for (const k of ['title', 'subtitle', 'group']) if (p[k] !== c[k]) errors.push(`${id}: ${k} differs from cards/_index.json ("${c[k]}" vs "${p[k]}")`);
  for (const k of ['summary', 'looks_like', 'escalate', 'mechanism', 'changeable', 'say', 'helps', 'medicines', 'consider', 'refs', 'deck', 'meta'])
    if (c[k] == null) errors.push(`${id}: missing "${k}"`);
  if (errors.some(e => e.startsWith(`${id}: missing`))) continue;
  if (c.mechanism.unknowns) errors.push(`${id}: remove mechanism.unknowns (section was dropped)`);
  if (c.changeable.head !== 'This is a temporary state only') errors.push(`${id}: changeable.head must be "This is a temporary state only"`);

  const used = new Set();
  const use = (where, refs) => (refs || []).forEach(r => { used.add(r); if (!c.refs[r]) errors.push(`${id}: ${where} cites "${r}", which is not in refs`); });
  c.mechanism.steps.forEach((s, i) => { checkGraded(id, `mechanism step ${i + 1}`, s); use(`mechanism step ${i + 1}`, s.refs); });
  checkGraded(id, 'changeable', c.changeable); use('changeable', c.changeable.refs);
  c.helps.forEach((h, i) => { checkGraded(id, `helps "${h.head}"`, h); use(`helps ${i + 1}`, h.refs); });
  c.medicines.items.forEach((m, i) => { checkGraded(id, `medicine "${m.head}"`, m); use(`medicine ${i + 1}`, m.refs); });
  for (const [r, x] of Object.entries(c.refs)) {
    if (!used.has(r)) warnings.push(`${id}: reference "${r}" is never cited`);
    if (!x.cite) errors.push(`${id}: reference "${r}" has no citation`);
    if (!x.doi && !x.url) errors.push(`${id}: reference "${r}" has no doi or url`);
    if (!CHECKED.includes(x.checked)) errors.push(`${id}: reference "${r}" has checked="${x.checked}"`);
  }
  if (!c.say.short || !c.say.longer || !(c.say.avoid || []).length) errors.push(`${id}: say needs short, longer and avoid`);

  // bedside pair
  const n = c.deck.nurse || {}, pt = c.deck.patient || {};
  for (const k of ['see', 'say', 'do', 'signs']) if (!n[k] || !n[k].length) errors.push(`${id}: deck.nurse needs "${k}"`);
  for (const k of ['title', 'front', 'helps_title', 'helps', 'close']) if (!pt[k] || !pt[k].length) errors.push(`${id}: deck.patient needs "${k}"`);
  if ((n.see || []).length > 4) errors.push(`${id}: deck.nurse.see has ${n.see.length} lines; 3 or 4 fit the card`);
  if ((n.do || []).length > 5) errors.push(`${id}: deck.nurse.do has ${n.do.length} lines; 5 at most fit the card`);
  if ((n.signs || []).length > 4) errors.push(`${id}: deck.nurse.signs has ${n.signs.length} lines; 4 at most fit the card`);
  if ((pt.helps || []).length > 6) errors.push(`${id}: deck.patient.helps has ${pt.helps.length} lines; 6 at most fit the card`);
  const nurseFront = [...(n.see || []), n.say || ''].join(' ').split(/\s+/).length;
  const nurseBack = [...(n.do || []), ...(n.signs || [])].join(' ').split(/\s+/).length;
  if (nurseFront > 95) errors.push(`${id}: nurse card front is ${nurseFront} words; keep it to 95`);
  if (nurseBack > 125) errors.push(`${id}: nurse card back is ${nurseBack} words; keep it to 125`);
  const front = (pt.front || []).join(' ').split(/\s+/).length;
  const back = [...(pt.helps || []), pt.close || ''].join(' ').split(/\s+/).length;
  if (front + back > 150) errors.push(`${id}: patient card is ${front + back} words; keep it to 150`);
  if (front > 80) errors.push(`${id}: patient card front is ${front} words; keep it to 80`);
  if (back > 85) errors.push(`${id}: patient card back is ${back} words; keep it to 85`);
  const ptext = [pt.title, ...(pt.front || []), pt.helps_title, ...(pt.helps || []), pt.close].join(' \u2022 ');
  const bad = ptext.match(PATIENT_BANNED);
  if (bad) errors.push(`${id}: patient card uses "${bad[0]}". No hedging, no "we/us/our", no "science" on the patient card`);
  const soft = ptext.match(PATIENT_SOFT);
  if (soft) warnings.push(`${id}: patient card uses "${soft[0]}"; fine for the person's experience ("may feel"), never for the cause`);
  const acr = [ptext, c.say.short, c.say.longer].join(' ').match(/\b[A-Z]{2,}\b/g);
  if (acr) warnings.push(`${id}: capitals that may be acronyms in patient-facing text: ${[...new Set(acr)].join(', ')}`);

  // crude guard against doses creeping in
  const text = JSON.stringify([c.say, c.helps, c.medicines.items.map(m => [m.does, m.watch, m.detail]), c.deck]);
  const dose = text.match(/\b\d+(\.\d+)?\s?(mg|mcg|micrograms?|milligrams?|mL|units|mmol)\b/i);
  if (dose) errors.push(`${id}: looks like a dose ("${dose[0]}"). Cards carry no doses`);
  cards[id] = c;
}

warnings.forEach(w => console.log('note  ' + w));
if (errors.length) { errors.forEach(e => console.error('ERROR ' + e)); process.exit(1); }
if (CHECK_ONLY) { console.log(`ok: ${files.length} card(s) pass`); process.exit(0); }

const ordered = Object.fromEntries(order.filter(id => cards[id]).map(id => [id, cards[id]]));
const safe = o => JSON.stringify(o).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, '');
const build = new Date().toISOString().slice(0, 10);
const data = `window.__CARDS__=${safe(ordered)};window.__INDEX__=${safe(index)};window.__BUILD__=${safe(build)};`;
const html = readFileSync('src/template.html', 'utf8').replace('/*__DATA__*/', () => data);
writeFileSync('index.html', html);
writeFileSync('sw.js', readFileSync('src/sw.template.js', 'utf8').replace('__BUILD__', build + '-' + Object.keys(ordered).length));
const deck = Object.fromEntries(Object.entries(ordered).map(([k, c]) => [k, { group: c.group, title: c.title, subtitle: c.subtitle, deck: c.deck }]));
writeFileSync('deck.html', readFileSync('src/deck.template.html', 'utf8').replace('/*__DATA__*/', () => `window.__DECK__=${safe(deck)};window.__INDEX__=${safe(index)};window.__BUILD__=${safe(build)};`));
console.log(`built index.html and deck.html: ${Object.keys(ordered).length} of ${planned.size} symptoms, ${(html.length / 1024).toFixed(0)} KB`);
