// type: use = Verbrauchsgut, perm = dauerhaft, cos = Optik
const ITEMS = [
  { id: 'lupe', name: 'Lupe (3×)', icon: '🔍', price: 120, type: 'use', qty: 3, desc: 'Markiert gefälschte Beweise in einem Fall (ab Landgericht).' },
  { id: 'detektor', name: 'Lügendetektor', icon: '📟', price: 150, type: 'use', qty: 1, desc: 'Zeigt einmal, ob der Angeklagte lügt.' },
  { id: 'uhr', name: 'Taschenuhr', icon: '⏱', price: 400, type: 'perm', desc: '+20 Sekunden Bedenkzeit pro Fall.' },
  { id: 'assistent', name: 'Assistent', icon: '📋', price: 600, type: 'perm', desc: 'Sortiert Beweise in belastend und entlastend.' },
  { id: 'hammer', name: 'Goldener Hammer', icon: '🔨', price: 500, type: 'cos', desc: 'Goldene Akzente und Hammer-Animation beim Urteil.' },
];

// sw = Vorschaufarben: Kopfzeile, Akte, Akzent
const THEMES = [
  { id: 'klassisch', name: 'Klassisch', price: 0, sw: ['#3a2a1c', '#f3ead8', '#8b5a2b'] },
  { id: 'modern', name: 'Modern', price: 250, sw: ['#1f2937', '#ffffff', '#2563eb'] },
  { id: 'samt', name: 'Samt', price: 300, sw: ['#2e1c33', '#f3ead8', '#6b2f7a'] },
  { id: 'marmor', name: 'Marmor', price: 400, sw: ['#d9d6cf', '#fbfaf7', '#5b6770'] },
  { id: 'nacht', name: 'Nachtgericht', price: 500, sw: ['#0b1020', '#1a2238', '#22d3ee'] },
];
