// Feste Test-Rezepte (frühere Piatto-Rezepte), damit Plan-, Preis- und Suchlogik unabhängig vom importierten Rezeptbestand geprüft wird.
// Nur für test.js – nicht Teil der App.
module.exports = [
 {
  "id": "ofenerdaepfel",
  "title": "Ofenerdäpfel mit Kräutertopfen",
  "emoji": "🥔",
  "hue": 38,
  "cat": "Hausmannskost",
  "time": 45,
  "tags": [
   "haus",
   "kalorienarm",
   "gesund"
  ],
  "needs": [
   "ofen"
  ],
  "m": [
   450,
   22,
   62,
   12
  ],
  "ing": {
   "erdaepfel": 350,
   "topfen": 125,
   "sauerrahm": 50,
   "schnittlauch": 0.25,
   "knoblauch": 0.5,
   "oel": 10,
   "salz": 0
  },
  "steps": [
   {
    "x": "Backrohr auf 200 °C Heißluft vorheizen. Erdäpfel waschen und halbieren."
   },
   {
    "x": "Erdäpfel mit Öl und Salz mischen und mit der Schnittfläche nach unten backen.",
    "t": 35
   },
   {
    "x": "Topfen mit Sauerrahm, gehacktem Knoblauch, Schnittlauch, Salz und Pfeffer glatt rühren."
   },
   {
    "x": "Erdäpfel mit Kräutertopfen servieren."
   }
  ]
 },
 {
  "id": "bolognese",
  "title": "Spaghetti Bolognese",
  "emoji": "🍝",
  "hue": 12,
  "cat": "Familienliebling",
  "time": 40,
  "tags": [
   "familie",
   "mediterran"
  ],
  "needs": [
   "kochfeld"
  ],
  "m": [
   690,
   33,
   88,
   22
  ],
  "leftovers": true,
  "ing": {
   "spaghetti": 110,
   "faschiertes": 100,
   "passata": 150,
   "karotten": 50,
   "zwiebel": 50,
   "parmesan": 10,
   "oregano": 0
  },
  "steps": [
   {
    "x": "Zwiebel und Karotten fein würfeln, mit dem Faschierten anbraten.",
    "t": 8
   },
   {
    "x": "Passata dazugeben, würzen und sanft köcheln lassen.",
    "t": 25
   },
   {
    "x": "Spaghetti bissfest kochen.",
    "t": 10
   },
   {
    "x": "Mit Sauce und geriebenem Käse servieren."
   }
  ]
 },
 {
  "id": "linseneintopf",
  "title": "Linseneintopf mit Erdäpfeln",
  "emoji": "🍲",
  "hue": 30,
  "cat": "Wohlfühlessen",
  "time": 45,
  "tags": [
   "haus",
   "gesund",
   "eiweiss"
  ],
  "needs": [
   "kochfeld"
  ],
  "m": [
   430,
   22,
   68,
   6
  ],
  "leftovers": true,
  "ing": {
   "linsen": 80,
   "karotten": 100,
   "erdaepfel": 120,
   "zwiebel": 50,
   "lauch": 0.25,
   "bruehe": 0.5,
   "essig": 0,
   "majoran": 0,
   "oel": 5
  },
  "steps": [
   {
    "x": "Zwiebel, Karotten, Lauch und Erdäpfel klein schneiden."
   },
   {
    "x": "Zwiebel in Öl anschwitzen, Gemüse kurz mitrösten.",
    "t": 5
   },
   {
    "x": "Linsen dazugeben, mit Wasser (ca. 300 ml pro Portion) und Suppenwürfel aufgießen und köcheln lassen.",
    "t": 30
   },
   {
    "x": "Mit Majoran, einem Schuss Essig, Salz und Pfeffer abschmecken."
   }
  ]
 },
 {
  "id": "slowgulasch",
  "title": "Rindsgulasch aus dem Slow Cooker",
  "emoji": "🥩",
  "hue": 8,
  "cat": "Hausmannskost",
  "time": 480,
  "tags": [
   "haus",
   "eiweiss"
  ],
  "needs": [
   "slowcooker"
  ],
  "m": [
   620,
   42,
   40,
   30
  ],
  "leftovers": true,
  "ing": {
   "rindsgulasch": 150,
   "zwiebel": 150,
   "paradeismark": 15,
   "paprikapulver": 0,
   "kuemmel": 0,
   "semmeln": 1
  },
  "steps": [
   {
    "x": "Zwiebeln in Streifen schneiden und in Öl braun rösten.",
    "t": 10
   },
   {
    "x": "Paprikapulver und Paradeismark kurz einrühren, mit Fleisch und etwas Wasser in den Slow Cooker geben."
   },
   {
    "x": "Auf niedriger Stufe garen lassen.",
    "t": 480
   },
   {
    "x": "Mit Kümmel abschmecken und mit Semmeln servieren."
   }
  ]
 },
 {
  "id": "lasagne",
  "title": "Lasagne",
  "emoji": "🍝",
  "hue": 14,
  "cat": "Familienliebling",
  "time": 75,
  "tags": [
   "familie",
   "mediterran"
  ],
  "needs": [
   "kochfeld",
   "ofen"
  ],
  "m": [
   720,
   36,
   66,
   34
  ],
  "leftovers": true,
  "ing": {
   "lasagne": 60,
   "faschiertes": 100,
   "passata": 150,
   "zwiebel": 40,
   "karotten": 40,
   "milch": 150,
   "butter": 10,
   "mehl": 0,
   "emmentaler": 30
  },
  "steps": [
   {
    "x": "Zwiebel und Karotten fein würfeln, mit dem Faschierten anbraten, Passata dazugeben und köcheln.",
    "t": 20
   },
   {
    "x": "Butter schmelzen, Mehl einrühren, mit Milch aufgießen und zu einer Béchamel köcheln.",
    "t": 5
   },
   {
    "x": "Backrohr auf 180 °C vorheizen. Sauce, Blätter und Béchamel abwechselnd schichten, mit Käse bestreuen."
   },
   {
    "x": "Goldbraun backen und vor dem Anschneiden kurz rasten lassen.",
    "t": 40
   }
  ]
 },
 {
  "id": "erdaepfelgulasch",
  "title": "Erdäpfelgulasch mit Würstel",
  "emoji": "🥘",
  "hue": 18,
  "cat": "Hausmannskost",
  "time": 40,
  "tags": [
   "haus",
   "familie"
  ],
  "needs": [
   "kochfeld"
  ],
  "m": [
   480,
   17,
   55,
   20
  ],
  "leftovers": true,
  "ing": {
   "erdaepfel": 300,
   "zwiebel": 80,
   "frankfurter": 75,
   "paradeismark": 15,
   "bruehe": 0.5,
   "paprikapulver": 0,
   "kuemmel": 0,
   "majoran": 0,
   "oel": 10
  },
  "steps": [
   {
    "x": "Zwiebeln fein würfeln und in Öl goldbraun anrösten.",
    "t": 8
   },
   {
    "x": "Paprikapulver und Paradeismark kurz einrühren, mit ca. 250 ml Wasser pro Portion und Suppenwürfel aufgießen."
   },
   {
    "x": "Erdäpfel schälen, würfeln, mit Kümmel und Majoran dazugeben und köcheln lassen, bis sie weich sind.",
    "t": 25
   },
   {
    "x": "Würstel in Scheiben schneiden und die letzten Minuten mitziehen lassen.",
    "t": 5
   },
   {
    "x": "Mit Salz und Pfeffer abschmecken. Schmeckt aufgewärmt am nächsten Tag noch besser."
   }
  ]
 },
 {
  "id": "semmelknoedel",
  "title": "Semmelknödel mit Schwammerlsauce",
  "emoji": "🍄",
  "hue": 38,
  "cat": "Hausmannskost",
  "time": 45,
  "tags": [
   "haus",
   "familie"
  ],
  "needs": [
   "kochfeld"
  ],
  "m": [
   640,
   22,
   78,
   26
  ],
  "ing": {
   "knoedelbrot": 90,
   "eier": 1,
   "milch": 100,
   "zwiebel": 50,
   "petersilie": 0.2,
   "champignons": 125,
   "schlagobers": 60,
   "butter": 10
  },
  "steps": [
   {
    "x": "Milch erwärmen, über das Knödelbrot gießen. Mit Ei, angerösteter Zwiebel, Petersilie und Salz verkneten, 15 Minuten ziehen lassen.",
    "t": 15
   },
   {
    "x": "Knödel formen und in leicht wallendem Salzwasser ziehen lassen.",
    "t": 15
   },
   {
    "x": "Champignons blättrig schneiden und in Butter anbraten.",
    "t": 5
   },
   {
    "x": "Mit Schlagobers aufgießen, einköcheln lassen, mit Salz, Pfeffer und Petersilie abschmecken.",
    "t": 4
   }
  ]
 },
 {
  "id": "laibchen",
  "title": "Faschierte Laibchen mit Erdäpfelpüree",
  "emoji": "🍔",
  "hue": 22,
  "cat": "Hausmannskost",
  "time": 45,
  "tags": [
   "haus",
   "familie",
   "eiweiss"
  ],
  "needs": [
   "kochfeld"
  ],
  "m": [
   720,
   36,
   52,
   38
  ],
  "ing": {
   "faschiertes": 125,
   "semmeln": 0.5,
   "eier": 0.25,
   "zwiebel": 30,
   "erdaepfel": 250,
   "milch": 60,
   "butter": 10,
   "majoran": 0
  },
  "steps": [
   {
    "x": "Semmel einweichen, ausdrücken. Mit Faschiertem, Ei, Zwiebel, Majoran, Salz zu einer Masse kneten."
   },
   {
    "x": "Erdäpfel schälen und weich kochen.",
    "t": 20
   },
   {
    "x": "Laibchen formen und in Öl langsam von beiden Seiten braten.",
    "t": 12
   },
   {
    "x": "Erdäpfel mit warmer Milch und Butter zu Püree stampfen."
   }
  ]
 },
 {
  "id": "gefuelltepaprika",
  "title": "Gefüllte Paprika in Paradeissauce",
  "emoji": "🫑",
  "hue": 8,
  "cat": "Hausmannskost",
  "time": 60,
  "tags": [
   "haus",
   "familie",
   "eiweiss"
  ],
  "needs": [
   "kochfeld"
  ],
  "m": [
   580,
   28,
   58,
   24
  ],
  "leftovers": true,
  "ing": {
   "paprika": 1,
   "faschiertes": 100,
   "reis": 40,
   "zwiebel": 30,
   "passata": 200,
   "eier": 0.25,
   "zucker": 0,
   "majoran": 0
  },
  "steps": [
   {
    "x": "Reis halb gar kochen.",
    "t": 8
   },
   {
    "x": "Faschiertes mit Reis, Zwiebel, Ei, Majoran, Salz und Pfeffer mischen. Paprika aushöhlen und füllen."
   },
   {
    "x": "Passata mit etwas Wasser und einer Prise Zucker aufkochen, Paprika einsetzen und zugedeckt köcheln.",
    "t": 40
   }
  ]
 },
 {
  "id": "palatschinken",
  "sweet": true,
  "title": "Topfenpalatschinken",
  "emoji": "🥞",
  "hue": 48,
  "cat": "Familienliebling",
  "time": 35,
  "tags": [
   "familie",
   "haus"
  ],
  "needs": [
   "kochfeld"
  ],
  "m": [
   540,
   26,
   60,
   20
  ],
  "ing": {
   "mehl": 60,
   "milch": 125,
   "eier": 1,
   "topfen": 80,
   "zucker": 0,
   "butter": 10,
   "zitrone": 0.25
  },
  "steps": [
   {
    "x": "Mehl, Milch, Eier und eine Prise Salz zu glattem Teig verrühren und kurz rasten lassen.",
    "t": 10
   },
   {
    "x": "Dünne Palatschinken in Butter backen.",
    "t": 12
   },
   {
    "x": "Topfen mit Zucker und Zitronenschale verrühren, einstreichen und einrollen."
   }
  ]
 }
];
