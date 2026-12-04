// Selbsttest der Planungs-Engine: node test.js
const assert = require('assert');
const D = require('./data.js'), P = require('./planner.js');
// Feste Test-Rezepte, damit Preis-/Planlogik unabhängig vom importierten Rezeptbestand geprüft wird
const FX = [
  { id: 'ofenerdaepfel', title: 'Test Ofenerdäpfel', cat: 'Test', time: 45, tags: ['haus'], needs: ['ofen'], m: [450, 22, 62, 12], steps: [{ x: 'a' }],
    ing: { erdaepfel: 350, topfen: 125, sauerrahm: 50, schnittlauch: 0.25, knoblauch: 0.5, oel: 0, salz: 0 } },
  { id: 'bolognese', title: 'Test Bolognese', cat: 'Test', time: 40, tags: ['familie'], needs: ['kochfeld'], m: [690, 33, 88, 22], steps: [{ x: 'a' }],
    ing: { spaghetti: 110, faschiertes: 100, passata: 150, zwiebel: 50 } },
  { id: 'linseneintopf', title: 'Test Linseneintopf', cat: 'Test', time: 45, tags: ['gesund'], needs: ['kochfeld'], m: [430, 22, 68, 6], leftovers: true, steps: [{ x: 'a' }],
    ing: { linsen: 80, karotten: 100, zwiebel: 50 } },
  { id: 'slowgulasch', title: 'Test Slow Cooker', cat: 'Test', time: 480, tags: ['haus'], needs: ['slowcooker'], m: [620, 42, 40, 30], steps: [{ x: 'a' }],
    ing: { rindsgulasch: 150, zwiebel: 150 } },
];
const RX = D.RECIPES.concat(FX);
const base = { store: 'hofer', adults: 2, kids: { on: false, count: 1, age: '4-10' }, meals: { lunch: false, dinner: true },
  budget: 40, styles: ['haus'], diet: 'none', dislikes: [], allergies: [], allergyMode: 'soft',
  equipment: ['kochfeld', 'ofen', 'mixer', 'mikrowelle'], fridge: true, freezer: true };

// Whole-Pack: 1 Portion Topfen (125 g) kostet einen ganzen 250-g-Becher
const wc = P.weekCost(['ofenerdaepfel'], RX, { ...base, adults: 1, store: 'spar' });
assert.strictEqual(wc.items.find(i => i.id === 'topfen').packs, 1);
assert.ok(Math.abs(wc.items.find(i => i.id === 'topfen').cost - 1.19) < 1e-9);
assert.ok(!wc.items.find(i => i.id === 'oel').cost, 'Vorrat nicht bepreist');

for (const r of RX) for (const id of Object.keys(r.ing)) assert.ok(D.INGREDIENTS[id], r.id + ':' + id);

const t = Date.now();
const plan = P.generate(base, RX, new Date('2026-11-23'));
assert.strictEqual(plan.length, 7);
const cost = P.weekCost(plan.map(s => s.rid), RX, base).total;
assert.ok(cost <= base.budget, 'Budget eingehalten: ' + cost.toFixed(2));

const vegan = P.generate({ ...base, diet: 'vegan', allergies: ['soy'], allergyMode: 'strict' }, RX);
for (const s of vegan) { const f = P.flagsOf(RX.find(r => r.id === s.rid)); assert.ok(!f.has('meat') && !f.has('dairy') && !f.has('soy') && !f.has('egg'), s.rid); }

const both = P.generate({ ...base, meals: { lunch: true, dinner: true }, budget: 70 }, RX);
const rb = P.rebalance(both.map((s, i) => i === 3 ? { ...s, rid: 'slowgulasch' } : s), 3, { ...base, equipment: [...base.equipment, 'slowcooker'], meals: { lunch: true, dinner: true }, budget: 70 }, RX);
assert.strictEqual(rb[3].rid, 'slowgulasch');
console.log('ok', cost.toFixed(2) + ' €', (Date.now() - t) + ' ms');

// Echte Preise: BILLA nutzt reale Packung, HOFER fällt auf Schätzung zurück
P.setPrices({ stores: { billa: { asOf: '2026-11-22', items: { topfen: { name: 'Clever Topfen 20%', price: 0.99, qty: 500 } } } } });
const tb = P.weekCost(['ofenerdaepfel'], RX, { ...base, adults: 1, store: 'billa' }).items.find(i => i.id === 'topfen');
assert.deepStrictEqual([tb.packs, tb.cost, tb.pack, tb.product], [1, 0.99, '500 g', 'Clever Topfen 20%']);
assert.ok(!P.weekCost(['ofenerdaepfel'], RX, { ...base, adults: 1 }).items.find(i => i.id === 'topfen').product);
P.setPrices(require('./prices.json'));
const real = P.generate({ ...base, store: 'billa' }, RX);
console.log('ok echte Preise BILLA', P.weekCost(real.map(s => s.rid), RX, { ...base, store: 'billa' }).total.toFixed(2) + ' €');

// Keine Doppelten: weder knappes Budget noch Mittag+Abend dürfen Rezepte wiederholen
for (const pr of [{ ...base, budget: 20 }, { ...base, meals: { lunch: true, dinner: true }, budget: 60 }, { ...base, store: 'billa', meals: { lunch: true, dinner: true }, budget: 300 }]) {
  for (let k = 0; k < 5; k++) { const ids = P.generate(pr, RX).map(s => s.rid); assert.strictEqual(new Set(ids).size, ids.length, 'Doppelt: ' + ids); }
}
// Kleiner Pool (vegan + streng Soja/Gluten): Wiederholung erlaubt, aber gleichmäßig verteilt
const small = { ...base, diet: 'vegan', allergies: ['soy', 'gluten'], allergyMode: 'strict', meals: { lunch: true, dinner: true } };
const sp = P.generate(small, RX).map(s => s.rid), max = Math.ceil(14 / RX.filter(r => P.eligible(r, small)).length);
assert.ok(Object.values(sp.reduce((m, id) => (m[id] = (m[id] || 0) + 1, m), {})).every(n => n <= max));
console.log('ok keine Doppelten');

// Aktionen: erkannt, gespart, bevorzugt
const { offerWas } = require('./scripts/prices.js');
assert.strictEqual(offerWas({ priceHistory: [{ date: '2026-11-19', price: 3.99 }, { date: '2026-10-01', price: 4.99 }] }, '2026-11-22'), 4.99);
assert.strictEqual(offerWas({ priceHistory: [{ date: '2026-10-19', price: 3.99 }, { date: '2026-10-01', price: 4.99 }] }, '2026-11-22'), null, 'zu alt');
assert.strictEqual(offerWas({ priceHistory: [{ date: '2026-11-19', price: 4.99 }, { date: '2026-10-01', price: 3.99 }] }, '2026-11-22'), null, 'teurer');
P.setPrices({ stores: { billa: { asOf: '2026-11-22', items: { faschiertes: { name: 'Clever Faschiertes', price: 3.99, qty: 500, was: 4.99 } } } } });
const bp = { ...base, store: 'billa', adults: 4 };
const fi = P.weekCost(['bolognese'], RX, bp).items.find(i => i.id === 'faschiertes');
assert.ok(Math.abs(fi.saved - 1) < 1e-9 && P.offersIn(RX.find(r => r.id === 'bolognese'), bp).length === 1);
assert.ok(P.prefScore(RX.find(r => r.id === 'bolognese'), bp) > P.prefScore(RX.find(r => r.id === 'bolognese'), base));
console.log('ok Aktionen');

// Flugblatt-Aktionen (marktguru): Packung über Grundpreis, Zuordnung, nur echte Ersparnis
const { matchOffers, packOfOffer } = require('./scripts/offers.js');
const { RULES } = require('./scripts/prices.js');
assert.deepStrictEqual(packOfOffer({ price: 4.99, referencePrice: 9.98, unit: { shortName: 'kg' } }), { unit: 'g', q: 500 });
const mk = (adv, name, price, ref, old, to = '2026-12-02') => ({ advertisers: [{ name: adv }], product: { name }, brand: { name: 'thisisnobrand123' }, price, referencePrice: ref, oldPrice: old, unit: { shortName: 'kg' }, validityDates: [{ from: '2026-11-18T00:00:00Z', to: to + 'T00:00:00Z' }] });
const reg = () => 6.99 / 500;
const m = matchOffers([mk('EUROSPAR', 'Gemischt Faschiertes', 4.99, 9.98, null), mk('HOFER', 'Faschiertes gemischt', 4.99, 9.98, null, '2026-11-20'),
  mk('Lidl', 'Gemischt Faschiertes', 7.99, 15.98, 8.49), mk('PENNY', 'Faschierte Laibchen gemischt', 2.99, 9.98, 3.99)], RULES, 'bio', reg, '2026-11-22');
assert.deepStrictEqual(Object.keys(m), ['spar'], 'abgelaufen (HOFER), teurer als Regal (Lidl), Laibchen (PENNY) ignoriert');
assert.strictEqual(m.spar.faschiertes.was, 6.99);
console.log('ok Flugblatt-Aktionen');

// Tage aussetzen: bleiben beim Neuplanen erhalten, feste Kochpause-Tage, keine Zutaten dafür
const wk = P.planWeek(base, RX, [], new Date('2026-11-23T12:00')); // Montag
wk[2] = { ...wk[2], rid: null, skip: 'self', note: 'Omas Gulasch' };
const wk2 = P.planWeek(base, RX, wk, new Date('2026-11-23T12:00'));
assert.deepStrictEqual([wk2[2].rid, wk2[2].skip, wk2[2].note], [null, 'self', 'Omas Gulasch']);
assert.ok(wk2.filter(s => s.rid).length === 6);
const fri = P.planWeek({ ...base, skipDays: [5] }, RX, [], new Date('2026-11-23T12:00'));
assert.ok(fri.every(s => (new Date(s.date + 'T12:00').getDay() === 5) === (s.skip === 'self' && !s.rid)), 'Freitag ausgesetzt');
console.log('ok Aussetzen');

// Abwechslung: höchstens 1 Süßspeise pro Woche, auch bei Mittag + Abend
for (let k = 0; k < 5; k++) {
  const w = P.generate({ ...base, meals: { lunch: true, dinner: true }, budget: 50 }, RX);
  assert.ok(w.filter(s => RX.find(r => r.id === s.rid).sweet).length <= 1, 'zu viel Süßes');
}
const t0 = Date.now(); P.generate({ ...base, meals: { lunch: true, dinner: true } }, RX); console.log('ok Süßspeisen, 14 Slots in', Date.now() - t0, 'ms');

// Lokales Datum statt UTC: 0:30 Uhr Wiener Zeit ist noch derselbe Tag
assert.strictEqual(P.isoDay(new Date(2026, 10, 23, 0, 30)), '2026-11-23');
assert.strictEqual(P.planWeek(base, RX, [], new Date(2026, 10, 23, 0, 30))[0].date, '2026-11-23');

// Knoblauch: 4 Zehen passen in ein 3er-Netz (~30 Zehen); echte Einzelknolle = 10 Zehen
P.setPrices({ stores: {} });
const garlic = { ...base, adults: 8 };
assert.strictEqual(P.weekCost(['ofenerdaepfel'], RX, garlic).items.find(i => i.id === 'knoblauch').packs, 1);
P.setPrices({ stores: { spar: { asOf: '2026-09-10', items: { knoblauch: { name: 'Knoblauch frisch 1 STK', price: 1.23, qty: 1 } } } } });
const kn = P.packOf('knoblauch', { ...base, store: 'spar' });
assert.deepStrictEqual([kn.packQty, kn.pack], [10, '1 Knolle']);

// Reste-Slot und sein Vorabend-Gericht bleiben beim Ausgleichen stehen
P.setPrices(require('./prices.json'));
const lb = { ...base, meals: { lunch: true, dinner: true }, budget: 30 };
const wl = P.planWeek(lb, RX, [], new Date('2026-11-23T12:00'));
wl[1] = { ...wl[1], rid: 'linseneintopf' }; wl[2] = { date: wl[2].date, meal: 'lunch', rid: 'linseneintopf', leftover: true };
const rl = P.rebalance(wl, -1, lb, RX);
assert.deepStrictEqual([rl[1].rid, rl[2].rid, rl[2].leftover], ['linseneintopf', 'linseneintopf', true]);
console.log('ok Datum, Knoblauch, Reste');

// Flugblatt: Großpackung außerhalb der Regel-Spanne (Faschiertes 400–600 g) zählt nicht als Aktion
assert.deepStrictEqual(matchOffers([mk('Lidl', 'Faschiertes gemischt', 6.49, 6.49, 8.49)], RULES, 'bio', reg, '2026-11-22'), {});
console.log('ok Aktions-Packungsgröße');

// Echte Rezepte (TheMealDB): Foto, Quelle, deutsche Schritte, gültige Zutaten, plausible Nährwerte
assert.ok(D.RECIPES.length >= 150, 'zu wenige Rezepte: ' + D.RECIPES.length);
assert.strictEqual(new Set(D.RECIPES.map(r => r.id)).size, D.RECIPES.length, 'doppelte IDs');
for (const r of D.RECIPES) {
  assert.ok(/^https:\/\/www\.themealdb\.com\/images\/media\/meals\/.+\.(jpg|png)$/.test(r.img), r.id + ' Foto');
  assert.ok(r.src && /^https:\/\/www\.themealdb\.com\/meal\/\d+$/.test(r.src.db) && r.src.en, r.id + ' Quelle');
  assert.ok(r.title && r.steps.length && r.steps.every(st => typeof st.x === 'string' && st.x.length > 3), r.id + ' Schritte');
  assert.ok(Object.keys(r.ing).every(id => D.INGREDIENTS[id]), r.id + ' Zutaten');
  assert.ok(r.m[0] >= 200 && r.m[0] <= 2000, r.id + ' kcal ' + r.m[0]);
}
console.log('ok', D.RECIPES.length, 'echte Rezepte mit Originalfoto');

// TheMealDB-Import: Mengenangaben → Piatto-Einheiten
const MI = require('./scripts/mealdb.js');
assert.deepStrictEqual(MI.parseMeasure('3/4 cup'), { q: 0.75, u: 'cup' });
assert.deepStrictEqual(MI.parseMeasure('1 1/2 tsp'), { q: 1.5, u: 'tsp' });
assert.deepStrictEqual(MI.parseMeasure('2 (400g) tins'), { q: 800, u: 'g' });
assert.deepStrictEqual(MI.parseMeasure('1 lb'), { q: 454, u: 'g' });
assert.deepStrictEqual(MI.parseMeasure('to taste'), { q: 0, u: 'none' });
assert.strictEqual(MI.toUnit(D.INGREDIENTS.zwiebel, 150, MI.parseMeasure('2')), 300, '2 Zwiebeln ≈ 300 g');
assert.strictEqual(MI.toUnit(D.INGREDIENTS.knoblauch, 1, MI.parseMeasure('3 cloves')), 3);
assert.strictEqual(MI.toUnit(D.INGREDIENTS.bruehe, 1, MI.parseMeasure('1 litre')), 2, '1 l Suppe = 2 Würfel');
assert.strictEqual(MI.minutesIn('Simmer for 20-25 minutes, then rest 1 hour'), 25);
assert.strictEqual(MI.minutesIn('chill 2 to 12 hours'), 720);
assert.deepStrictEqual(MI.stripNumbering([{ x: '1 Backrohr vorheizen. 2 Germ zugeben.' }, { x: '3 Mehl sieben.' }, { x: '4 2 Zwiebeln hacken.' }]).map(s => s.x),
  ['Backrohr vorheizen. Germ zugeben.', 'Mehl sieben.', '2 Zwiebeln hacken.']);
assert.strictEqual(MI.stripNumbering([{ x: '1 EL Öl erhitzen.' }, { x: 'Huhn anbraten.' }, { x: '2 EL Paste einrühren.' }, { x: 'Würzen. 3 Zehen Knoblauch dazu.' }])[0].x, '1 EL Öl erhitzen.', 'Mengen mit Einheit bleiben');
assert.deepStrictEqual(MI.stripNumbering([{ x: '2 Zwiebeln hacken.' }, { x: 'Anbraten.' }, { x: 'Servieren.' }]).map(s => s.x)[0], '2 Zwiebeln hacken.', 'normale Mengen bleiben');
console.log('ok Import-Umrechnung');
