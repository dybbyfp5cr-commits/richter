const TIERS = [
  { name: 'Bagatellgericht', minLevel: 1, time: 90, pay: 40, desc: 'Eindeutige Beweise, kleine Streitigkeiten' },
  { name: 'Amtsgericht', minLevel: 4, time: 75, pay: 100, desc: 'Widersprüchliche Beweise' },
  { name: 'Landgericht', minLevel: 7, time: 60, pay: 250, desc: 'Gefälschte Beweise, schwere Straftaten' },
];
const FUTURE = { name: 'Oberstes Gericht', minLevel: 10, desc: 'Grundsatzfälle und moralische Dilemmata', soon: true };

const FEM = ['Lena', 'Mia', 'Sara', 'Hannah', 'Emma', 'Nora', 'Lea', 'Ida'];
const MASC = ['Jonas', 'Felix', 'Tim', 'Lukas', 'Paul', 'Ben', 'Max', 'Erik'];
const LAST = ['Krüger', 'Becker', 'Wolf', 'Schröder', 'Neumann', 'Brandt', 'Vogel', 'Hartmann', 'Lorenz', 'Kaiser', 'Busch', 'Graf'];
const PLACES = ['der Altstadt', 'Nordhafen', 'Lindenau', 'Westend', 'dem Ostviertel', 'Seefeld', 'Birkenhain'];
const ANOMALIES = [
  'Datum auf dem Dokument: 31. April',
  'Uhrzeit im Protokoll: 25:40 Uhr',
  'Unterschrift weicht deutlich von der Akte ab',
  'Zeuge wohnt laut Melderegister seit zwei Jahren im Ausland',
  'Stempel einer Behörde, die seit 2019 aufgelöst ist',
  'Seitenzahlen springen von 2 auf 5',
];

// {A} Angeklagte(r), {K} Geschädigte(r), {O} Ort, {D} Tattag. sev: 1 Verwarnung … 4 Haft
const CASES = [
  // Bagatellgericht
  { t: 0, sev: 1, charge: 'Ruhestörung', story: '{A} soll am {D} bis tief in die Nacht laute Musik in einer Wohnung in {O} gespielt haben.',
    sK: '{K} konnte die ganze Nacht nicht schlafen, die Bässe waren durch die Wand zu spüren.', sA: 'Ich habe nur leise ferngesehen und bin früh ins Bett.',
    g: ['Zwei weitere Nachbarn bestätigen laute Musik bis 2 Uhr.', 'Polizeiprotokoll: Lärm-Einsatz an der Wohnungstür von {A} um 1:15 Uhr.', 'Lieferdienst-Beleg: 12 Pizzen an die Adresse von {A} um 23 Uhr.'],
    i: ['Hotelrechnung: {A} übernachtete am {D} in einer anderen Stadt.', 'Hausmeister: Der Lärm kam aus der Wohnung darüber.', 'Der Stromzähler von {A} zeigt in der Nacht fast keinen Verbrauch.'] },
  { t: 0, sev: 2, charge: 'Unerlaubtes Parken', story: '{A} soll am {D} erneut auf dem Privatparkplatz von {K} in {O} geparkt haben.',
    sK: 'Jeden Morgen steht dieses Auto auf dem Platz von {K}.', sA: 'Ich parke immer im Parkhaus, das war nicht mein Wagen.',
    g: ['Foto des Wagens mit dem Kennzeichen von {A} auf dem Parkplatz.', 'Strafzettel des Ordnungsamts auf den Namen von {A}.', 'Eine Kollegin bestätigt, dass {A} dort regelmäßig parkt.'],
    i: ['Parkhaus-Abo von {A} mit Ein- und Ausfahrtszeiten für den {D}.', 'Das Kennzeichen auf dem Foto unterscheidet sich in einer Ziffer.', 'Das Auto von {A} war laut Werkstattrechnung am {D} in Reparatur.'] },
  { t: 0, sev: 2, charge: 'Sachbeschädigung', story: '{A} soll am {D} den Gartenzaun von {K} in {O} eingedrückt haben.',
    sK: '{A} hat seit Monaten Streit mit {K} wegen dieses Zauns.', sA: 'Ich habe den Zaun nicht angefasst.',
    g: ['Lackspuren am Zaun passen zum Rasentraktor von {A}.', 'Nachricht von {A} an einen Freund: „Der Zaun steht nicht mehr lange.“', 'Eine Überwachungskamera zeigt eine Person in der Jacke von {A} am Zaun.'],
    i: ['Wetterdienst: Sturmböen mit 90 km/h in der Nacht zum {D}.', 'Weitere Zäune in der Straße wurden in derselben Nacht beschädigt.', '{A} lag am {D} mit Gipsbein im Krankenhaus.'] },
  { t: 0, sev: 2, charge: 'Schwarzfahren', story: '{A} soll am {D} ohne gültigen Fahrschein mit der Straßenbahn durch {O} gefahren sein.',
    sK: 'Kontrolleur {K}: Die Person hatte kein Ticket und wollte an der nächsten Haltestelle flüchten.', sA: 'Ich hatte ein Monatsticket, die App ist nur abgestürzt.',
    g: ['Das Ticketsystem zeigt kein aktives Abo von {A} am {D}.', 'Kontrollprotokoll: {A} gab zuerst einen falschen Namen an.', '{A} wurde dieses Jahr schon zweimal ohne Ticket erwischt.'],
    i: ['Kontoauszug: Abbuchung eines Monatstickets von {A} für diesen Monat.', 'Der Verkehrsbetrieb meldet eine Störung der Ticket-App am {D}.', 'Screenshot des gültigen Tickets, aufgenommen zwei Tage vorher.'] },
  { t: 0, sev: 3, charge: 'Graffiti', story: '{A} soll am {D} die Wand des Rathauses in {O} besprüht haben.',
    sK: 'Die Reinigung kostet die Stadt 3.000 Euro.', sA: 'Ich male nur auf Leinwand.',
    g: ['Bei {A} wurden Sprühdosen in genau den Farben des Graffitis gefunden.', 'Das Graffiti trägt das Kürzel, mit dem {A} online postet.', 'Frische Farbreste an den Schuhen von {A}.'],
    i: ['Laut Arbeitszeiterfassung war {A} zur Tatzeit in der Nachtschicht.', 'Ein anderer Sprayer hat sich online zu dem Bild bekannt.', 'Laut Labor stammen die Farbreste bei {A} von einer Wohnungsrenovierung.'] },
  // Amtsgericht
  { t: 1, sev: 2, charge: 'Ladendiebstahl', story: '{A} soll am {D} in einem Elektronikmarkt in {O} Kopfhörer für 280 Euro gestohlen haben.',
    sK: 'Filialleiter {K}: Der Alarm ging los, als {A} den Laden verließ.', sA: 'Ich hatte die Kopfhörer am Vortag gekauft und den Bon nicht dabei.',
    g: ['Video zeigt, wie {A} eine Verpackung in die Tasche steckt.', 'Die Seriennummer gehört zu einem Gerät, das nie verkauft wurde.', 'Bei {A} wurde ein Werkzeug zum Entfernen von Sicherungsetiketten gefunden.'],
    i: ['Kassenbon vom Vortag mit passender Seriennummer.', 'Der Kassierer gibt zu, beim Kauf das Sicherungsetikett vergessen zu haben.', 'Kartenzahlung von {A} im Markt am Vortag über 279,99 Euro.'] },
  { t: 1, sev: 3, charge: 'Online-Betrug', story: '{A} soll am {D} eine Spielkonsole online verkauft, das Geld kassiert und nie geliefert haben.',
    sK: '{K} hat 450 Euro überwiesen und nie etwas bekommen.', sA: 'Ich habe das Paket verschickt, es ist verloren gegangen.',
    g: ['Das Empfängerkonto der Überweisung gehört {A}.', 'Dasselbe Foto der Konsole wurde in sieben weiteren Anzeigen verwendet.', 'Die angebliche Sendungsnummer existiert beim Versanddienst nicht.'],
    i: ['Einlieferungsbeleg der Post über 4,2 kg an die Adresse von {K}.', 'Der Versanddienst bestätigt einen Paketverlust im Verteilzentrum.', '{A} hat {K} vor der Anzeige eine Rückzahlung angeboten.'] },
  { t: 1, sev: 3, charge: 'Fahrerflucht', story: '{A} soll am {D} in {O} ein parkendes Auto gerammt und weitergefahren sein.',
    sK: 'Das Auto von {K} hat eine große Delle, niemand hat einen Zettel hinterlassen.', sA: 'Mein Auto hatte den Schaden schon vorher.',
    g: ['Lacksplitter am Auto von {K} passen zur Farbe des Wagens von {A}.', 'Ein Zeuge hat sich das Kennzeichen von {A} notiert.', '{A} hat am Tag danach bei einer Werkstatt eine neue Stoßstange angefragt.'],
    i: ['Werkstattfoto zeigt die Delle am Auto von {A} schon drei Monate früher.', 'Das notierte Kennzeichen gehört zu einem anderen Fahrzeugmodell.', 'Laut Fahrtenbuch war der Wagen von {A} am {D} in einer anderen Stadt.'] },
  { t: 1, sev: 3, charge: 'Versicherungsbetrug', story: '{A} soll am {D} ein teures E-Bike als gestohlen gemeldet haben, das es nie gab.',
    sK: 'Versicherung {K}: Die Kaufbelege wirken nachträglich erstellt.', sA: 'Das Rad wurde vor dem Supermarkt geklaut.',
    g: ['Der Händler auf der Rechnung hat dieses Modell nie geführt.', 'Nachbarn haben {A} nie mit einem E-Bike gesehen.', 'Kurz vor der Meldung wurde die Versicherungssumme erhöht.'],
    i: ['Fotos zeigen {A} im Sommer mit dem E-Bike auf einer Radtour.', 'Die Rahmennummer taucht in einer Online-Anzeige eines Hehlers auf.', 'Das Video des Supermarkts zeigt einen Unbekannten, der ein E-Bike wegträgt.'] },
  { t: 1, sev: 2, charge: 'Hausfriedensbruch', story: '{A} soll am {D} nachts ohne Erlaubnis das Grundstück von {K} in {O} betreten haben.',
    sK: '{A} stand mitten in der Nacht im Garten von {K}.', sA: 'Ich habe nur meine entlaufene Katze gesucht.',
    g: ['Fußabdrücke im Beet passen zu den Schuhen von {A}.', 'Laut Gutachten wurde das Gartentor aufgehebelt.', '{A} hat schon einmal eine Unterlassungserklärung gegenüber {K} unterschrieben.'],
    i: ['Der Tierarzt bestätigt: Die Katze von {A} war am {D} als entlaufen gemeldet.', '{K} hatte {A} per Nachricht erlaubt, den Garten zu betreten.', 'Laut Hausmeister war das Tor seit Wochen kaputt und offen.'] },
  // Landgericht
  { t: 2, sev: 3, charge: 'Körperverletzung', story: '{A} soll am {D} in einer Bar in {O} {K} mit einer Flasche verletzt haben.',
    sK: '{A} hat {K} ohne Grund angegriffen.', sA: '{K} hat mich angegriffen, ich habe mich nur gewehrt.',
    g: ['Der Barkeeper sah, wie {A} zuerst zuschlug.', 'Nachricht von {A} am Abend: „Heute kriegt {K} was ab.“', '{A} hat nach der Tat die Kleidung im Müll entsorgt.'],
    i: ['Das Video der Bar zeigt, dass {K} zuerst mit einem Stuhl ausholt.', 'Laut Arztbericht hat {A} Abwehrverletzungen an beiden Armen.', 'Zwei Gäste bestätigen, dass {K} {A} vorher bedroht hatte.'] },
  { t: 2, sev: 4, charge: 'Unterschlagung', story: '{A} soll als Buchhaltung der Firma von {K} in {O} über zwei Jahre 180.000 Euro abgezweigt haben.',
    sK: 'Das Geld fehlt, und nur {A} hatte Zugriff auf die Konten.', sA: 'Mehrere Leute kannten die Passwörter.',
    g: ['Die Überweisungen gingen auf ein Konto, das auf den Bruder von {A} läuft.', '{A} hat letztes Jahr bar eine Ferienwohnung gekauft.', 'Die Überweisungen wurden vom Rechner von {A} freigegeben.'],
    i: ['IT-Protokoll: Die Zugriffe kamen von einer fremden IP, während {A} im Urlaub war.', 'Ein Kollege hatte laut Zeugin das Passwort von {A} auf einem Zettel.', 'Laut Notar wurde die Ferienwohnung geerbt, nicht gekauft.'] },
  { t: 2, sev: 4, charge: 'Brandstiftung', story: '{A} soll am {D} die eigene Lagerhalle in {O} angezündet haben, um die Versicherung zu kassieren.',
    sK: 'Versicherung {K}: Die Firma war pleite, der Brand kam sehr gelegen.', sA: 'Ich habe durch den Brand alles verloren.',
    g: ['Brandgutachten: Brandbeschleuniger an drei Stellen.', 'Die Firma von {A} hatte 400.000 Euro Schulden.', 'Das Handy von {A} war zur Brandzeit in der Funkzelle der Halle eingeloggt.'],
    i: ['Brandgutachten: Ursache war ein Kurzschluss im Sicherungskasten.', '{A} war zur Tatzeit nachweislich auf einer Hochzeit 200 km entfernt.', 'Die Versicherungssumme lag unter dem Wert der Ware.'] },
  { t: 2, sev: 4, charge: 'Bestechlichkeit', story: '{A} soll im Bauamt {O} von Bauunternehmer {K} Geld für eine Baugenehmigung angenommen haben.',
    sK: 'Die Genehmigung für {K} kam auffällig schnell.', sA: 'Ich habe nach Vorschrift gearbeitet.',
    g: ['Bareinzahlung von 25.000 Euro auf das Konto von {A} eine Woche nach der Genehmigung.', '{K} hat in der Vernehmung die Zahlung gestanden.', 'Die Genehmigung wurde an einem Sonntag erteilt.'],
    i: ['Laut Kaufvertrag stammt die Einzahlung aus einem Autoverkauf.', 'Drei andere Genehmigungen wurden im selben Zeitraum ebenso schnell erteilt.', '{K} hat das Geständnis widerrufen: Es sei unter Druck entstanden.'] },
  { t: 2, sev: 4, charge: 'Einbruchserie', story: '{A} soll fünf Einbrüche in Häuser in {O} begangen haben, zuletzt am {D} bei {K}.',
    sK: 'Bei {K} wurde Schmuck im Wert von 12.000 Euro gestohlen.', sA: 'Ich kenne diese Häuser nicht einmal.',
    g: ['Schmuck von {K} wurde bei einem Pfandleiher auf den Namen von {A} versetzt.', 'Eine DNA-Spur am Fensterrahmen stimmt mit {A} überein.', 'Bei {A} wurde Einbruchswerkzeug gefunden.'],
    i: ['Laut Gefängnisakte saß {A} bei zwei der Einbrüche noch in Haft.', 'Der Pfandleiher erkennt {A} auf Fotos nicht wieder.', 'Laut Labor ist die DNA-Spur verunreinigt und nicht verwertbar.'] },
];

const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const personName = g => pick(g === 'f' ? FEM : MASC) + ' ' + pick(LAST);

// done = Indizes bereits beantworteter Fälle; sind alle einer Stufe durch, beginnt die Runde neu (ohne den letzten)
function generateCase(tier, done = [], last = -1) {
  const all = CASES.filter(c => c.t === tier);
  let pool = all.filter(c => !done.includes(CASES.indexOf(c)));
  if (!pool.length) {
    all.forEach(c => { const k = done.indexOf(CASES.indexOf(c)); if (k >= 0) done.splice(k, 1); });
    pool = all.filter(c => CASES.indexOf(c) !== last);
  }
  const tpl = pick(pool);
  const gender = Math.random() < 0.5 ? 'f' : 'm';
  const v = { A: personName(gender), K: personName(Math.random() < 0.5 ? 'f' : 'm'), O: pick(PLACES) };
  while (v.K === v.A) v.K = personName(gender);
  v.D = new Date(2026, Math.floor(Math.random() * 11), 1 + Math.floor(Math.random() * 28)).toLocaleDateString('de-DE');
  const fill = s => s.replace(/\{(\w)\}/g, (m, k) => v[k]);
  const guilty = Math.random() < 0.55;
  const ts = guilty ? 'g' : 'i', os = guilty ? 'i' : 'g';
  const tru = shuffle(tpl[ts]), opp = shuffle(tpl[os]);
  const mk = (text, side, fake) => ({ text: fill(text), side, fake: !!fake });
  let ev;
  if (tier === 0) ev = tru.map(x => mk(x, ts));
  else if (tier === 1) ev = [...tru.map(x => mk(x, ts)), mk(opp[0], os)];
  else {
    const f = Math.random() < 0.5 ? 1 : 2, an = shuffle(ANOMALIES);
    ev = [...tru.slice(0, 4 - f).map(x => mk(x, ts)), mk(opp[0], os),
      ...opp.slice(1, 1 + f).map((x, i) => mk(x + ' — ' + an[i], os, true))];
  }
  return {
    tier, guilty, sev: tpl.sev, A: v.A, date: v.D, gender, tpl: CASES.indexOf(tpl),
    az: 'Az. ' + (100 + Math.floor(Math.random() * 900)) + '/26',
    charge: tpl.charge, story: fill(tpl.story), sK: fill(tpl.sK), sA: tpl.sA,
    evidence: shuffle(ev), msgs: [],
  };
}
