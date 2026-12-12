// Checks every card, then writes a single self-contained index.html.
// Run: node build.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const GRADES = ['established', 'supported', 'model', 'consensus', 'speculative', 'unsourced'];
const CHECKED = ['abstract', 'full text', 'title and scope only'];
const errors = [], warnings = [];
const index = JSON.parse(readFileSync('cards/_index.json', 'utf8'));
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

for (const f of readdirSync('cards').filter(f => f.endsWith('.json') && !f.startsWith('_')).sort()) {
  let c;
  try { c = JSON.parse(readFileSync(`cards/${f}`, 'utf8')); } catch (e) { errors.push(`${f}: not valid JSON (${e.message})`); continue; }
  const id = c.id;
  if (f !== `${id}.json`) errors.push(`${f}: id "${id}" does not match the file name`);
  const p = planned.get(id);
  if (!p) errors.push(`${id}: not listed in cards/_index.json`);
  else for (const k of ['title', 'subtitle', 'group']) if (p[k] !== c[k]) errors.push(`${id}: ${k} differs from cards/_index.json`);
  for (const k of ['summary', 'looks_like', 'escalate', 'mechanism', 'changeable', 'say', 'helps', 'medicines', 'consider', 'refs', 'meta'])
    if (c[k] == null) errors.push(`${id}: missing "${k}"`);
  if (errors.some(e => e.startsWith(`${id}: missing`))) continue;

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
  // crude guard against doses creeping in
  if (c.deck) {
    const n = c.deck.nurse || {}, p = c.deck.patient || {};
    for (const k of ['see', 'say', 'do', 'signs']) if (!n[k] || !n[k].length) errors.push(`${id}: deck.nurse needs "${k}"`);
    for (const k of ['title', 'front', 'helps_title', 'helps', 'close']) if (!p[k] || !p[k].length) errors.push(`${id}: deck.patient needs "${k}"`);
    const words = [...(p.front || []), ...(p.helps || []), p.close || ''].join(' ').split(/\s+/).length;
    if (words > 150) errors.push(`${id}: patient card is ${words} words; keep it to 150`);
  } else warnings.push(`${id}: no bedside cards yet`);
  const text = JSON.stringify([c.say, c.helps, c.medicines.items.map(m => [m.does, m.watch]), c.deck || {}]);
  const dose = text.match(/\b\d+(\.\d+)?\s?(mg|mcg|micrograms?|milligrams?|mL|units)\b/i);
  if (dose) errors.push(`${id}: looks like a dose ("${dose[0]}"). Cards carry no doses`);
  cards[id] = c;
}

warnings.forEach(w => console.log('note  ' + w));
if (errors.length) { errors.forEach(e => console.error('ERROR ' + e)); process.exit(1); }

const safe = o => JSON.stringify(o).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, '');
const build = new Date().toISOString().slice(0, 10);
const data = `window.__CARDS__=${safe(cards)};window.__INDEX__=${safe(index)};window.__BUILD__=${safe(build)};`;
const html = readFileSync('src/template.html', 'utf8').replace('/*__DATA__*/', () => data);
writeFileSync('index.html', html);
writeFileSync('sw.js', readFileSync('src/sw.template.js', 'utf8').replace('__BUILD__', build + '-' + Object.keys(cards).length));
const deck = Object.fromEntries(Object.entries(cards).filter(([, c]) => c.deck).map(([k, c]) => [k, { group: c.group, title: c.title, subtitle: c.subtitle, deck: c.deck }]));
writeFileSync('deck.html', readFileSync('src/deck.template.html', 'utf8').replace('/*__DATA__*/', () => `window.__DECK__=${safe(deck)};`));
console.log(`built index.html: ${Object.keys(cards).length} of ${planned.size} cards, ${(html.length / 1024).toFixed(0)} KB`);
