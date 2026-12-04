// Durchschnittliche Nährwerte [kcal, Eiweiß g, Kohlenhydrate g, Fett g]
// pro 100 g/ml bei Einheit g/ml, sonst pro Einheit (Stk, Kopf, Bund, Zehe, Würfel, Stange).
// Quelle: gerundete Durchschnittswerte gängiger Nährwerttabellen – für Rezeptschätzungen, nicht für medizinische Zwecke.
module.exports = {
  erdaepfel: [77, 2, 17, 0.1], zwiebel: [40, 1.1, 9, 0.1], roteZwiebel: [40, 1.1, 9, 0.1], schalotten: [72, 2.5, 17, 0.1], knoblauch: [4, 0.2, 1, 0],
  karotten: [41, 0.9, 10, 0.2], paradeiser: [18, 0.9, 3.9, 0.2], cherryparadeiser: [18, 0.9, 3.9, 0.2], paprika: [40, 1.5, 9, 0.4], zucchini: [33, 2.4, 6, 0.6],
  melanzani: [75, 3, 18, 0.5], karfiol: [150, 11, 30, 1.7], brokkoli: [34, 2.8, 7, 0.4], weisskraut: [25, 1.3, 6, 0.1], rotkraut: [31, 1.4, 7, 0.2],
  salat: [65, 6, 11, 1], gurke: [45, 2, 11, 0.3], champignons: [22, 3.1, 3.3, 0.3], lauch: [55, 1.5, 13, 0.3], zitrone: [17, 0.6, 5, 0.2], limette: [20, 0.5, 7, 0.1],
  petersilie: [18, 1.5, 3, 0.4], schnittlauch: [15, 1.5, 2, 0.3], koriander: [12, 1, 2, 0.2], minze: [35, 2, 4, 0.5], basilikum: [12, 1.6, 1, 0.3], dill: [22, 1.7, 3, 0.5],
  ingwer: [80, 1.8, 18, 0.8], fruehlingszwiebel: [32, 1.8, 7, 0.2], kuerbis: [26, 1, 6.5, 0.1], suesskartoffel: [86, 1.6, 20, 0.1], chilischote: [40, 1.9, 9, 0.4],
  sellerie: [16, 0.7, 3, 0.2], rucola: [25, 2.6, 3.7, 0.7], gruenebohnen: [31, 1.8, 7, 0.2], sprossen: [30, 3, 6, 0.2], pakchoi: [40, 4, 6, 0.6], roteruebe: [44, 1.7, 10, 0.2],
  fenchel: [75, 3, 18, 0.5], orange: [47, 0.9, 12, 0.1], avocado: [320, 4, 17, 29], spargel: [20, 2.2, 3.9, 0.1],
  semmeln: [150, 5, 30, 1], tortillas: [140, 4, 24, 3.5], schwarzbrot: [240, 8, 48, 1.5], baguette: [270, 9, 55, 1.5], toastbrot: [260, 8, 48, 3.5], pita: [250, 9, 50, 1.5],
  knoedelbrot: [260, 9, 50, 2],
  feta: [260, 14, 4, 21], emmentaler: [380, 28, 0, 30], bergkaese: [400, 28, 0, 32], mozzarella: [250, 18, 1, 19], parmesan: [400, 35, 0, 28], frischkaese: [250, 6, 4, 24],
  ziegenkaese: [270, 18, 1, 21], topfen: [100, 12, 4, 4], schlagobers: [340, 2, 3, 36], sauerrahm: [190, 3, 4, 18], cremefraiche: [290, 2.5, 3, 30], milch: [64, 3.4, 4.8, 3.5],
  butter: [740, 0.7, 0.6, 82], eier: [80, 7, 0.5, 5.5], joghurt: [65, 3.8, 4.5, 3.5], tofu: [130, 14, 2, 8], blaetterteig: [400, 6, 35, 26],
  huhn: [110, 23, 0, 1.5], huhnkeulen: [180, 18, 0, 12], pute: [105, 24, 0, 1], faschiertes: [250, 18, 0, 20], rindsgulasch: [150, 21, 0, 7], rindsteak: [140, 22, 0, 5],
  schnitzel: [120, 22, 0, 3], schweinsschulter: [240, 17, 0, 19], lamm: [230, 17, 0, 18], speck: [400, 13, 0, 39], schinken: [110, 18, 1, 4], chorizo: [450, 24, 2, 38],
  bratwurst: [300, 13, 1, 27], frankfurter: [270, 12, 1, 24], gyros: [200, 18, 1, 14],
  lachs: [200, 20, 0, 13], weissfisch: [80, 18, 0, 1], garnelen: [70, 16, 0, 1], thunfisch: [110, 25, 0, 1], raeucherlachs: [180, 22, 0, 10], fischstaebchen: [200, 12, 18, 9],
  reis: [350, 7, 78, 0.6], reisnudeln: [360, 6, 82, 0.5], spaghetti: [355, 12, 72, 1.5], penne: [355, 12, 72, 1.5], fleckerl: [360, 13, 70, 3], lasagne: [355, 12, 72, 1.5],
  couscous: [360, 12, 72, 1.5], linsen: [300, 24, 50, 1.5], roteLinsen: [330, 24, 55, 1.5], kritharaki: [355, 12, 72, 1.5], gnocchi: [150, 3.5, 32, 0.5],
  kichererbsen: [120, 7, 16, 2.5], kidney: [100, 7, 13, 0.5], bohnen: [110, 7, 15, 0.5], weisseBohnen: [95, 6.5, 13, 0.5], mais: [80, 2.8, 15, 1.2],
  dosenparadeiser: [22, 1.1, 3.5, 0.2], passata: [30, 1.4, 5, 0.2], paradeismark: [80, 4.3, 14, 0.5], kokosmilch: [180, 1.8, 3, 18], currypaste: [130, 2, 12, 8],
  sojasauce: [60, 8, 5, 0], fischsauce: [35, 5, 4, 0], austernsauce: [50, 1, 11, 0], erdnuesse: [600, 26, 12, 50], erdnussmus: [600, 25, 15, 50], sesam: [570, 18, 23, 50],
  oliven: [150, 1, 3, 15], kapern: [25, 2, 5, 0.9], getrParadeiser: [210, 5, 23, 14], sauerkraut: [20, 1.5, 3, 0.3], weisswein: [70, 0, 2.6, 0], rotwein: [70, 0, 2.6, 0],
  broesel: [360, 12, 72, 2], bruehe: [10, 0.5, 1, 0.5], erbsen: [80, 5, 14, 0.4], spinat: [23, 2.9, 3.6, 0.4], wokgemuese: [35, 2, 6, 0.3],
  // Vorrat, der relevant Energie liefert (Werte pro 10 g)
  'pantry:oel': [90, 0, 0, 10], 'pantry:olivenoel': [90, 0, 0, 10], 'pantry:zucker': [40, 0, 10, 0], 'pantry:mehl': [35, 1, 7, 0.1], 'pantry:mayonnaise': [70, 0.1, 0.3, 7.5],
};
