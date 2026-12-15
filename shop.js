// type: use = Verbrauchsgut, perm = dauerhaft, cos = Optik
const ITEMS = [
  { id: 'lupe', name: 'Lupe (3×)', icon: '🔍', price: 120, type: 'use', qty: 3, desc: 'Markiert gefälschte Beweise in einem Fall (ab Landgericht).' },
  { id: 'detektor', name: 'Lügendetektor', icon: '📟', price: 150, type: 'use', qty: 1, desc: 'Zeigt einmal, ob der Angeklagte lügt.' },
  { id: 'uhr', name: 'Taschenuhr', icon: '⏱', price: 400, type: 'perm', desc: '+20 Sekunden Bedenkzeit pro Fall.' },
  { id: 'assistent', name: 'Assistent', icon: '📋', price: 600, type: 'perm', desc: 'Sortiert Beweise in belastend und entlastend.' },
  { id: 'robe', name: 'Samtrobe', icon: '👘', price: 300, type: 'cos', desc: 'Purpurnes Design für deinen Gerichtssaal.' },
  { id: 'hammer', name: 'Goldener Hammer', icon: '🔨', price: 500, type: 'cos', desc: 'Goldene Akzente und Hammerschlag beim Urteil.' },
];
