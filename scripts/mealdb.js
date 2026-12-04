// Importiert echte Rezepte samt Originalfoto von TheMealDB (themealdb.com, freie API) → recipes.js
//   node scripts/mealdb.js            holt alle Rezepte (A–Z) über die offizielle API
//   node scripts/mealdb.js <dir>      liest stattdessen f_a.json … f_z.json aus <dir>
//   --candidates <out.json>           schreibt die übersetzungsbedürftigen Rezepte (englisch) für die Übersetzung
// Übersetzungen (Titel + Schritte, Deutsch/Österreich) liegen in scripts/mealdb-de.json; nur übersetzte Rezepte landen in der App.
const fs = require('fs');
const D = require('../data.js');
const { M } = require('./mealdb-map.js');
const NUT = require('./nutrition.js');

const MAIN = new Set(['Beef', 'Chicken', 'Pork', 'Lamb', 'Seafood', 'Vegetarian', 'Vegan', 'Pasta', 'Miscellaneous', 'Breakfast']);
const AREA = { British: 'Britisch', Irish: 'Irisch', French: 'Französisch', Italian: 'Italienisch', Spanish: 'Spanisch', Portuguese: 'Portugiesisch', Greek: 'Griechisch',
  Turkish: 'Türkisch', Polish: 'Polnisch', Croatian: 'Kroatisch', Dutch: 'Niederländisch', Norway: 'Norwegisch', 'United States': 'Amerikanisch', Canadian: 'Kanadisch',
  Mexican: 'Mexikanisch', Jamaican: 'Karibisch', Chinese: 'Chinesisch', Thai: 'Thailändisch', Vietnamese: 'Vietnamesisch', Japanese: 'Japanisch', Malaysian: 'Malaysisch',
  Filipino: 'Philippinisch', India: 'Indisch', Indian: 'Indisch', Moroccan: 'Marokkanisch', Egyptian: 'Ägyptisch', Tunisian: 'Tunesisch', Kenyan: 'Afrikanisch', Australian: 'Australisch',
  Argentina: 'Argentinisch', Venezuela: 'Venezolanisch', 'Saudi Arabian': 'Arabisch', Russian: 'Russisch', Ukrainian: 'Ukrainisch' };
const CAT = { Beef: 'Rind', Chicken: 'Huhn', Pork: 'Schwein', Lamb: 'Lamm', Seafood: 'Fisch & Meeresfrüchte', Vegetarian: 'Vegetarisch', Vegan: 'Vegan', Pasta: 'Pasta', Miscellaneous: 'Allerlei', Breakfast: 'Frühstück' };
const ASIA = new Set(['Chinese', 'Thai', 'Vietnamese', 'Japanese', 'Malaysian', 'Filipino', 'India', 'Indian']);
const MED = new Set(['Italian', 'Spanish', 'Portuguese', 'Greek', 'Turkish', 'Croatian', 'Moroccan', 'Egyptian', 'Tunisian', 'French']);
const HOME = new Set(['British', 'Irish', 'Polish', 'Dutch', 'Norway', 'Russian', 'Ukrainian', 'Canadian']);
// Gewicht eines Stücks (für Portionsschätzung)
const PIECE_G = { paprika: 150, zucchini: 250, melanzani: 300, karfiol: 600, eier: 55, avocado: 150, salat: 300, gurke: 350, limette: 60, zitrone: 100, knoblauch: 5,
  tortillas: 40, pita: 80, semmeln: 60, pakchoi: 200, fenchel: 250, lauch: 200, bruehe: 0, petersilie: 30, koriander: 30, minze: 30, basilikum: 30, dill: 30, schnittlauch: 30, fruehlingszwiebel: 100 };

// Trockenware (zählt nicht zur Frischmenge, quillt beim Kochen)
const DRY = new Set(['reis', 'reisnudeln', 'spaghetti', 'penne', 'lasagne', 'couscous', 'linsen', 'roteLinsen', 'kritharaki', 'fleckerl', 'bruehe']);
const num = s => { s = s.replace(/½/g, ' 1/2').replace(/¼/g, ' 1/4').replace(/¾/g, ' 3/4').trim();
  let m = s.match(/^(\d+)\s+(\d+)\/(\d+)/); if (m) return +m[1] + +m[2] / +m[3];   // 1 1/2
  m = s.match(/^(\d+)\/(\d+)/); if (m) return +m[1] / +m[2];                       // 3/4
  m = s.match(/^(\d+(?:[.,]\d+)?)/); return m ? parseFloat(m[1].replace(',', '.')) : null; };

// Maßangabe → { q, u } mit u ∈ g, ml, pc (Stück), tbsp, tsp, cup, can, clove, bunch, handful, slice, none
function parseMeasure(raw) {
  let s = (raw || '').toLowerCase().replace(/\s+/g, ' ').trim();
  // „1 (12 oz.) bag“ / „2 (400g) tins“: Angabe in Klammern × Anzahl
  const par = s.match(/^(\d+(?:\s+\d+\/\d+)?|\d+\/\d+)?\s*\(([^)]*\d[^)]*(?:g|kg|ml|oz|lb)[^)]*)\)/);
  if (par) { const inner = parseMeasure(par[2]); if (inner.u === 'g' || inner.u === 'ml') return { q: inner.q * (par[1] ? num(par[1]) : 1), u: inner.u }; }
  if (!s || /taste|pinch|dash|sprinkl|garnish|for frying|drizzle|splash|as required|to serve|serve/.test(s)) return { q: 0, u: 'none' };
  const juice = s.match(/juice of (\d+(?:\/\d+)?|½|one|two|half)/); if (juice) return { q: { one: 1, two: 2, half: 0.5, '½': 0.5 }[juice[1]] || num(juice[1]), u: 'pc' };
  const n = num(s.replace(/^(about|approx\.?|around)\s+/, '')) ?? (/^(a|an|one)\b/.test(s) ? 1 : /^half\b/.test(s) ? 0.5 : null);
  const has = re => re.test(s);
  const q = n ?? 1;
  if (has(/\d\s*kg|\bkg\b/)) return { q: q * 1000, u: 'g' };
  if (has(/\d\s*(g|gr|grams?)\b|\bgrams?\b/)) return { q, u: 'g' };
  if (has(/\d\s*(ml)\b|\bml\b/)) return { q, u: 'ml' };
  if (has(/\d\s*(l|litres?|liters?)\b|\blitres?\b|\bliters?\b/)) return { q: q * 1000, u: 'ml' };
  if (has(/\blbs?\b|pounds?/)) return { q: q * 454, u: 'g' };
  if (has(/\boz\b|ounces?/)) return { q: q * 28, u: 'g' };
  if (has(/tbsp|tbs|tablespoon|tblsp/)) return { q, u: 'tbsp' };
  if (has(/tsp|teaspoon/)) return { q, u: 'tsp' };
  if (has(/\bcups?\b/)) return { q, u: 'cup' };
  if (has(/\b(tins?|cans?)\b/)) return { q, u: 'can' };
  if (has(/florets?/)) return { q, u: 'floret' };
  if (has(/cloves?/)) return { q, u: 'clove' };
  if (has(/bunch/)) return { q, u: 'bunch' };
  if (has(/handful/)) return { q, u: 'handful' };
  if (has(/slices?|rashers?/)) return { q, u: 'slice' };
  if (has(/sprigs?|leaves|stalks?|sticks?|knob|thumb|inch|cm\b/)) return { q, u: has(/thumb|inch|cm\b|knob/) ? 'knob' : 'sprig' };
  return n == null ? { q: 1, u: 'pc' } : { q: n, u: 'pc' };
}

// Umrechnung in die Einheit der Piatto-Zutat
function toUnit(ing, piece, { q, u }) {
  const metric = ing.unit === 'g' || ing.unit === 'ml';
  if (u === 'none') return metric ? 0 : 0;
  if (metric) {
    const liquidCup = ing.unit === 'ml' ? 240 : 180;
    const g = { g: q, ml: q, tbsp: q * 15, tsp: q * 5, cup: q * liquidCup, can: q * 400, slice: q * (piece > 1 ? piece : 30), handful: q * 30, knob: q * 15, sprig: q * 3, bunch: q * 100,
      clove: q * 5, floret: q * 25, pc: q * (piece > 1 ? piece : ing.packQty) }[u];
    return g ?? 0;
  }
  // Zähleinheiten (Stk, Zehe, Bund, Kopf, Stange, Würfel)
  if (ing.unit === 'Würfel') return u === 'ml' ? q / 500 : u === 'cup' ? q * 0.5 : Math.min(q, 2); // 1 Würfel ≈ 500 ml Suppe
  if (ing.unit === 'Bund' || ing.unit === 'Topf') return { bunch: q, handful: q * 0.5, cup: q * 0.5, tbsp: q * 0.1, tsp: q * 0.05, g: q / 30, sprig: q * 0.05, pc: q * (piece || 0.25), slice: 0.1, ml: q / 30 }[u] ?? 0.25;
  if (ing.unit === 'Zehe') return { clove: q, pc: q * (piece || 1), tsp: q, tbsp: q * 3, g: q / 5 }[u] ?? q;
  const pg = PIECE_G[ing.id] || 150;
  if (u === 'g' || u === 'ml') return q / pg;
  if (u === 'cup' || u === 'tbsp' || u === 'tsp') return { cup: 1, tbsp: 0.15, tsp: 0.05 }[u] * q * (ing.id === 'limette' || ing.id === 'zitrone' ? 1.5 : 0.5);
  return q * (piece && piece < 1 ? piece : 1);
}

const ingList = m => [...Array(20)].map((_, i) => [(m['strIngredient' + (i + 1)] || '').trim(), (m['strMeasure' + (i + 1)] || '').trim()]).filter(x => x[0]);
// Erste Zeitangabe eines Schritts (bei Spannen der obere Wert): „simmer 20-25 minutes“ → 25
const minutesIn = t => { const x = t.match(/(\d+)(?:\s*(?:-|–|to)\s*(\d+))?\s*(minutes?|mins?|hours?|hrs?)/i); return x ? +(x[2] || x[1]) * (/h/i.test(x[3]) ? 60 : 1) : 0; };
function splitSteps(text) {
  let lines = text.replace(/\r/g, '').split(/\n+/).map(x => x.trim()).filter(x => x && !/^(step\s*\d+|\d+\.?)$/i.test(x)).map(x => x.replace(/^(step\s*\d+[:.)]?\s*|\d+[.)]\s+)/i, ''));
  if (lines.length === 1) lines = lines[0].split(/(?<=\.)\s+(?=[A-Z])/);
  const out = []; for (const l of lines) { if (out.length && (l.length < 40 || out[out.length - 1].length < 40)) out[out.length - 1] += ' ' + l; else out.push(l); }
  return out;
}

function convert(m) {
  const total = {}, pantryNut = [0, 0, 0, 0], missing = [];
  for (const [name, measure] of ingList(m)) {
    const hit = M[name.toLowerCase()];
    if (!hit) { missing.push(name); continue; }
    const [ref, piece] = hit, pm = parseMeasure(measure);
    if (ref.startsWith('pantry:')) {
      const id = ref.slice(7), nut = NUT[ref];
      total[id] = 0;
      // Frittier-/Bratfett nur bis 4 EL (60 g) pro Rezept anrechnen – der Rest bleibt in der Pfanne
      if (nut) { const raw = toUnit({ unit: 'g', packQty: 10 }, 0, pm), g = id === 'oel' || id === 'olivenoel' ? Math.min(60, raw) : raw; for (let k = 0; k < 4; k++) pantryNut[k] += nut[k] * g / 10; }
      continue;
    }
    const ing = D.INGREDIENTS[ref];
    total[ref] = (total[ref] || 0) + Math.max(0, toUnit(ing, piece, pm.q === 0 && pm.u === 'none' ? { q: 1, u: 'pc' } : pm));
  }
  if (missing.length) return { missing };
  // Portionen über die Gesamtenergie schätzen (TheMealDB nennt keine Portionen): ~700 kcal je Hauptmahlzeit
  let kcal = pantryNut[0];
  for (const [id, q] of Object.entries(total)) { const n = NUT[id], I = D.INGREDIENTS[id]; if (n) kcal += I.unit === 'g' || I.unit === 'ml' ? n[0] * q / 100 : n[0] * q; }
  // Leichte Gerichte (Suppen, Gemüse) haben wenig Energie, aber viel Menge → zusätzlich über die Frischware schätzen
  let fresh = 0;
  for (const [id, q] of Object.entries(total)) { const I = D.INGREDIENTS[id]; if (I.flags.includes('pantry') || DRY.has(id)) continue; fresh += I.unit === 'g' || I.unit === 'ml' ? q : q * (PIECE_G[id] ?? 150); }
  const servings = Math.min(10, Math.max(2, Math.round(kcal / 700), Math.round(fresh / 550)));
  const ing = {}, mac = [...pantryNut];
  for (const [id, q] of Object.entries(total)) {
    const I = D.INGREDIENTS[id], per = q / servings;
    ing[id] = I.flags.includes('pantry') ? 0 : I.unit === 'g' || I.unit === 'ml' ? Math.max(5, Math.round(per / 5) * 5) : Math.max(0.05, Math.round(per * 20) / 20);
    const n = NUT[id]; if (n) for (let k = 0; k < 4; k++) mac[k] += (I.unit === 'g' || I.unit === 'ml' ? n[k] * q / 100 : n[k] * q);
  }
  const macro = mac.map(v => Math.round(v / servings));
  return { ing, servings, macro };
}

function meta(m, conv) {
  const txt = m.strInstructions || '', lower = txt.toLowerCase(), name = m.strMeal.toLowerCase();
  const needs = new Set();
  if (/\boven\b|bake|roast|grill/.test(lower) && !/grill pan|griddle/.test(lower)) needs.add('ofen');
  if (/blend|food processor|blitz|liquidi[sz]e/.test(lower)) needs.add('mixer');
  if (/slow cooker|crock ?pot/.test(lower)) needs.add('slowcooker');
  if (/air fryer/.test(lower)) needs.add('airfryer');
  if (/pan|pot|wok|hob|boil|simmer|fry|saute|sauté|heat|stir/.test(lower)) needs.add('kochfeld');
  const steps = splitSteps(txt).slice(0, 14);
  // Kochzeit: Zeitangaben der Schritte (Wartezeiten > 3 Std. wie Marinieren/über Nacht zählen nicht) + 15 Min. Vorbereitung
  const time = Math.min(240, Math.max(15, Math.round((steps.reduce((s, x) => { const v = minutesIn(x); return s + (v > 180 ? 0 : v); }, 0) * 0.8 + 15) / 5) * 5));
  const [kcal, prot] = conv.macro;
  const tags = new Set();
  if (time <= 30) tags.add('schnell');
  if (kcal && kcal <= 500) tags.add('kalorienarm');
  if (prot >= 28) tags.add('eiweiss');
  if (ASIA.has(m.strArea)) tags.add('asiatisch');
  if (MED.has(m.strArea)) tags.add('mediterran');
  if (HOME.has(m.strArea) || /stew|pie|roast|goulash|casserole|sausage|schnitzel|dumpling|cabbage/.test(name)) tags.add('haus');
  if (/burger|pizza|kebab|curry|taco|fried rice|noodle|wrap|nugget|fajita|quesadilla|chow mein|pad thai|burrito|gyro/.test(name)) tags.add('lieferdienst');
  if (/pasta|spaghetti|lasagne|lasagna|bolognese|burger|meatball|chicken|pie|pizza|macaroni|sausage/.test(name)) tags.add('familie');
  if ((m.strCategory === 'Vegetarian' || m.strCategory === 'Vegan' || m.strCategory === 'Seafood') && kcal < 650) tags.add('gesund');
  return {
    needs: [...needs], time, tags: [...tags],
    leftovers: /stew|curry|soup|chili|chilli|casserole|bake|lasagn|goulash|dal|tagine|ragu|bolognese|braise/.test(name),
    cat: AREA[m.strArea] || CAT[m.strCategory] || 'International', steps,
  };
}

async function load(dir) {
  const letters = 'abcdefghijklmnopqrstuvwxyz'.split('');
  const all = [];
  for (const l of letters) {
    const j = dir ? JSON.parse(fs.readFileSync(`${dir}/f_${l}.json`)) : await (await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?f=${l}`)).json();
    all.push(...(j.meals || []));
  }
  return all;
}

async function main() {
  const args = process.argv.slice(2), ci = args.indexOf('--candidates');
  const candOut = ci >= 0 ? args.splice(ci, 2)[1] : null;
  const all = await load(args[0]);
  const de = fs.existsSync(__dirname + '/mealdb-de.json') ? JSON.parse(fs.readFileSync(__dirname + '/mealdb-de.json')) : {};
  const stats = { total: all.length, main: 0, mapped: 0, used: 0 }, miss = {}, cands = [], recipes = [], titles = new Set();
  for (const m of all) {
    if (!MAIN.has(m.strCategory) || !m.strMealThumb) continue;
    stats.main++;
    const conv = convert(m);
    if (conv.missing) { conv.missing.forEach(x => miss[x.toLowerCase()] = (miss[x.toLowerCase()] || 0) + 1); continue; }
    if (conv.macro[0] < 200 || Object.keys(conv.ing).length < 4 || /\b(sauce|dip|dressing|oil|salsa|paste|marinade|seasoning|stock|broth|gravy|chutney|relish|spread|aceite)\b/i.test(m.strMeal)) continue; // keine Mahlzeit
    stats.mapped++;
    const mt = meta(m, conv), id = 'm' + m.idMeal;
    cands.push({ id, title: m.strMeal, steps: mt.steps });
    const t = de[id];
    if (!t || t.skip) continue;
    if (titles.has(t.title.toLowerCase())) continue; // doppelte Rezepte in der Quelle (z. B. Piroggen 2×)
    titles.add(t.title.toLowerCase());
    // Timer per Index aus dem Original; danach Reste der Quellseite (Bildunterschriften, Werbung) entfernen
    const steps = t.steps.map((x, i) => { const min = minutesIn(mt.steps[i] || '') || +((x.match(/(\d+)\s*(Min|Std)/) || [])[1] || 0) * (/Std/.test(x) ? 60 : 1); return min && min <= 180 ? { x, t: min } : { x }; })
      .map(st => ({ ...st, x: st.x.replace(/\s*\((Bild|Video|Werbung|Anzeige)[^)]*\)/g, '').trim() })).filter(st => st.x.length > 3);
    stripNumbering(steps);
    // Nur ein langer Schritt → an Satzgrenzen in zwei Teile teilen (Kochmodus braucht mehrere Schritte)
    if (steps.length === 1) { const ss = steps[0].x.split(/(?<=\.)\s+/), h = Math.ceil(ss.length / 2); if (ss.length > 1) { const t0 = steps[0].t; steps.splice(0, 1, { x: ss.slice(0, h).join(' ') }, { x: ss.slice(h).join(' ') }); if (t0) steps[/Min\./.test(steps[0].x) ? 0 : 1].t = t0; } }
    const timerSum = steps.reduce((a, st) => a + (st.t || 0), 0);
    const time = Math.min(480, Math.max(mt.time, Math.ceil(timerSum * 0.9 / 5) * 5));
    const tags = mt.tags.filter(g => g !== 'schnell' || time <= 30);
    if (!tags.length) tags.push(m.strCategory === 'Seafood' || m.strCategory === 'Vegetarian' || m.strCategory === 'Vegan' ? 'gesund' : 'haus');
    recipes.push({ id, title: t.title, cat: mt.cat, time, tags, needs: mt.needs, m: conv.macro, leftovers: mt.leftovers || undefined,
      ing: conv.ing, steps, img: m.strMealThumb, src: { db: `https://www.themealdb.com/meal/${m.idMeal}`, orig: m.strSource || null, en: m.strMeal } });
    stats.used++;
  }
  console.error(stats, 'häufigste fehlende Zutaten:', Object.entries(miss).sort((a, b) => b[1] - a[1]).slice(0, 40).map(x => x.join(':')).join(', '));
  if (candOut) fs.writeFileSync(candOut, JSON.stringify(cands, null, 1));
  const body = `// Automatisch erzeugt von scripts/mealdb.js – nicht von Hand bearbeiten.\n// Echte Rezepte samt Foto von TheMealDB (https://www.themealdb.com), Texte ins Deutsche übersetzt;\n// Mengen pro Portion in Piatto-Einheiten, Nährwerte aus scripts/nutrition.js geschätzt.\n(function (root) {\n  const RECIPES = ${JSON.stringify(recipes, null, 1)};\n  if (typeof module !== 'undefined') module.exports = RECIPES; else root.PIATTO_RECIPES = RECIPES;\n})(this);\n`;
  if (!candOut) fs.writeFileSync(__dirname + '/../recipes.js', body);
}
// Quelltexte mit Inline-Nummern („1 Backrohr vorheizen. 2 Zucker …“): nur fortlaufende Nummern entfernen,
// damit Mengen wie „2 Zwiebeln“ stehen bleiben.
function stripNumbering(steps) {
  // Probelauf mit fortlaufendem Zähler: führende („3 Mehl …“) und eingebettete („… vorheizen. 2 Zucker …“) Nummern.
  // Nur übernehmen, wenn mind. 3 Nummern lückenlos gezählt wurden – sonst sind es Mengen („1 EL“, „2 Dosen“).
  const UNIT = '(?!(EL|TL|g|kg|ml|l|Dosen?|Stk\\.?|Stück|Prisen?|Tassen?|Zehen?|Bund|Handvoll|Scheiben?|Becher|Pkg|Packung|Würfel|cm|Min|Std)\\b)';
  let n = 1;
  const out = steps.map(st => {
    let x = st.x;
    if (new RegExp('^' + n + '\\s+' + UNIT + '\\S').test(x)) { x = x.slice(String(n).length + 1); n++; }
    for (;;) { const re = new RegExp('([.!?:])\\s+' + n + '\\s+' + UNIT + '(?=[A-ZÄÖÜ])'); if (!re.test(x)) break; x = x.replace(re, '$1 '); n++; }
    return x;
  });
  if (n - 1 >= 3) steps.forEach((st, i) => { st.x = out[i]; });
  return steps;
}
module.exports = { stripNumbering, parseMeasure, toUnit, convert, splitSteps, minutesIn };
if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
