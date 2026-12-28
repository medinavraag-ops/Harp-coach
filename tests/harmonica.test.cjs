const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
const inlineScript = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(match => match[1]).find(script => script.includes('const PHASES'));

function extract(start, end, from = 0) {
  const startIndex = inlineScript.indexOf(start, from);
  assert.notEqual(startIndex, -1, `Repère introuvable : ${start}`);
  const endIndex = inlineScript.indexOf(end, startIndex + start.length);
  assert.notEqual(endIndex, -1, `Repère introuvable : ${end}`);
  return inlineScript.slice(startIndex, endIndex);
}

const executable = [
  extract('const LEXIQUE =', '// --- DATA EXERCICES'),
  extract('const PHASES =', 'const SONGS ='),
  extract('const SONGS =', 'const STATUS ='),
  extract('const STATUS =', '// ============================================================'),
  extract('const HARMONICA_BLOW_MIDI', 'function TabNote({'),
  extract('function parseTab', 'function SongEditor'),
  extract('function shuffle', '// ===== CHRONO PAR EXERCICE')
].join('\n');

const context = vm.createContext({ console });
vm.runInContext(executable + '\nthis.api = { LEXIQUE, PHASES, SONGS, STATUS, HARMONICA_BLOW_MIDI, HARMONICA_DRAW_MIDI, MAX_BEND_SEMITONES, BLUES_12_BARS, midiForNote, tabNoteMidins, parseTab, computeSession };', context);
const api = context.api;
const plain = value => JSON.parse(JSON.stringify(value));
const exercises = api.PHASES.flatMap(phase => phase.exercises);
const allTabs = [
  ...exercises.flatMap(exercise => exercise.tabs || []),
  ...api.SONGS.flatMap(song => song.tabs || [])
];

function compactNotes(tab) {
  return tab.notes.filter(note => !note.sep && !note.gliss).map(note => [note.h, note.d]);
}

test('le JavaScript inline et le viewport sont valides', () => {
  assert.ok(inlineScript);
  assert.doesNotThrow(() => new vm.Script(inlineScript));
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1\.0">/);
  assert.doesNotMatch(html, /user-scalable=no|maximum-scale=1\.0/);
});

test('les identifiants et les volumes du programme sont cohérents', () => {
  assert.equal(api.PHASES.length, 13);
  assert.equal(exercises.length, 48);
  assert.equal(api.SONGS.length, 13);
  assert.equal(new Set(api.PHASES.map(phase => phase.id)).size, api.PHASES.length);
  assert.equal(new Set(exercises.map(exercise => exercise.id)).size, exercises.length);
  assert.equal(new Set(api.SONGS.map(song => song.id)).size, api.SONGS.length);
  assert.equal(api.LEXIQUE.flatMap(category => category.terms).length, 27);
});

test('toutes les notes, tous les bends et toutes les sources sont valides', () => {
  const directions = new Set(['b', 'd', 'bd', 'bb', 'ob', 'od']);
  for (const tab of allTabs) {
    assert.ok(Array.isArray(tab.notes) && tab.notes.length > 0, tab.label);
    if (tab.sourceUrl) assert.match(tab.sourceUrl, /^https:\/\//);
    for (const note of tab.notes) {
      if (note.sep || note.gliss) continue;
      const holes = Array.isArray(note.h) ? note.h : [note.h];
      assert.ok(holes.length > 0, tab.label);
      for (const hole of holes) {
        assert.ok(Number.isInteger(hole) && hole >= 1 && hole <= 10, `${tab.label} : trou ${hole}`);
      }
      assert.ok(directions.has(note.d), `${tab.label} : direction ${note.d}`);
      if (note.d === 'bd' || note.d === 'bb') {
        const maximum = api.MAX_BEND_SEMITONES[note.d][holes[0] - 1];
        assert.ok(Number.isInteger(note.b) && note.b >= 1 && note.b <= maximum, `${tab.label} : bend invalide trou ${holes[0]}`);
      }
      assert.ok(api.tabNoteMidins(note).every(midi => Number.isInteger(midi)), `${tab.label} : note non jouable`);
    }
  }
});

test('la correspondance des notes Richter et des techniques est exacte', () => {
  assert.equal(api.midiForNote(4, 'b'), 72);
  assert.equal(api.midiForNote(4, 'd'), 74);
  assert.equal(api.midiForNote(4, 'bd', 1), 73);
  assert.equal(api.midiForNote(6, 'bd', 1), 80);
  assert.equal(api.midiForNote(8, 'bb', 1), 87);
  assert.equal(api.midiForNote(10, 'bb', 2), 94);
  assert.equal(api.midiForNote(5, 'ob'), 78);
  assert.equal(api.midiForNote(7, 'od'), 85);
  assert.equal(api.midiForNote(11, 'b'), null);
  assert.equal(api.midiForNote(4, 'inconnu'), null);
});

test('Frère Jacques suit les quatre phrases de référence', () => {
  const exercise = exercises.find(item => item.id === 'p3e2');
  assert.equal(exercise.tabs.length, 4);
  assert.deepEqual(plain(compactNotes(exercise.tabs[2])), [
    [6, 'b'], [6, 'd'], [6, 'b'], [5, 'd'], [5, 'b'], [4, 'b'],
    [6, 'b'], [6, 'd'], [6, 'b'], [5, 'd'], [5, 'b'], [4, 'b']
  ]);
  assert.deepEqual(plain(compactNotes(exercise.tabs[3])), [[4, 'b'], [3, 'b'], [4, 'b'], [4, 'b'], [3, 'b'], [4, 'b']]);
  assert.ok(exercise.tabs.every(tab => tab.sourceUrl.includes('frere-jacques')));
});

test('Ode à la joie contient les six phrases corrigées', () => {
  const song = api.SONGS.find(item => item.id === 's2');
  const reference = [
    '5 5 -5 6 6 -5 5 -4 4 4 -4 5 5 -4 -4',
    '5 5 -5 6 6 -5 5 -4 4 4 -4 5 -4 4 4',
    '-4 -4 5 4 -4 5 -5 5 4 -4 5 -5 5 -4 4 -4 3 5',
    '5 -5 6 6 -5 5 -4 4 4 -4 5 -4 4 4',
    '-4 -4 5 4 -4 5 -5 5 4 -4 5 -5 5 -4 4 -4 3 5',
    '5 -5 6 6 -5 5 -4 4 4 -4 5 -4 4 4'
  ];
  assert.equal(song.tabs.length, reference.length);
  song.tabs.forEach((tab, index) => {
    const expected = api.parseTab(reference[index], '')[0].notes.map(note => [note.h, note.d]);
    assert.deepEqual(plain(compactNotes(tab)), plain(expected), tab.label);
    assert.match(tab.sourceUrl, /ode-to-joy/);
  });
  assert.equal(song.tabs[2].notes.at(-1).h, 5);
  assert.equal(song.tabs[2].notes.at(-1).beats, 2);
});

test('le parseur gère le trou 10, les accords et toutes les techniques', () => {
  const errors = [];
  const tabs = api.parseTab("10 -10 1,2,10 8' -3'' 5o -7o 4x2 |", '', errors);
  assert.equal(errors.length, 0);
  assert.equal(tabs.length, 1);
  const notes = tabs[0].notes;
  assert.deepEqual(plain(notes[0]), { h: 10, d: 'b' });
  assert.deepEqual(plain(notes[1]), { h: 10, d: 'd' });
  assert.deepEqual(plain(notes[2]), { h: [1, 2, 10], d: 'b' });
  assert.deepEqual(plain(notes[3]), { h: 8, d: 'bb', b: 1 });
  assert.deepEqual(plain(notes[4]), { h: 3, d: 'bd', b: 2 });
  assert.deepEqual(plain(notes[5]), { h: 5, d: 'ob' });
  assert.deepEqual(plain(notes[6]), { h: 7, d: 'od' });
  assert.deepEqual(plain(notes[7]), { h: 4, d: 'b', beats: 2 });
  assert.deepEqual(plain(notes[8]), { sep: true });
  assert.deepEqual(plain(api.parseTab('123 -123', '')[0].notes.map(note => note.h)), [[1, 2, 3], [1, 2, 3]]);
});

test('le parseur signale les saisies invalides avec leurs vraies lignes', () => {
  const errors = [];
  const tabs = api.parseTab('0 11 1,0,11 abc', '', errors);
  assert.equal(tabs.length, 0);
  assert.equal(errors.length, 4);
  assert.deepEqual(plain(errors.map(error => error.line)), [1, 1, 1, 1]);
  const spacedErrors = [];
  const spaced = api.parseTab('4\n\nabc', 'Première\n\nTroisième', spacedErrors);
  assert.equal(spacedErrors[0].line, 3);
  assert.equal(spaced.length, 1);
  const withLyrics = api.parseTab('4\n\n-4', 'Première\n\nTroisième', []);
  assert.equal(withLyrics[1].lyric, 'Troisième');
});

test('les paroles disponibles sont associées à leurs phrases', () => {
  const expectedCounts = { s3: 5, s4: 2, s8: 4, s10: 4 };
  for (const [songId, count] of Object.entries(expectedCounts)) {
    const song = api.SONGS.find(item => item.id === songId);
    assert.equal(song.tabs.filter(tab => tab.lyric).length, count, song.title);
  }
  assert.equal(api.SONGS.find(song => song.id === 's3').tabs[0].lyric, 'Oh when the saints');
  assert.match(api.SONGS.find(song => song.id === 's4').tabs[0].lyric, /\n/);
  assert.match(api.SONGS.find(song => song.id === 's8').tabs[3].lyric, /Was blind, but now I see/);
  assert.equal(api.SONGS.find(song => song.id === 's10').tabs[4].lyric, undefined);
  const brotherJohn = exercises.find(exercise => exercise.id === 'p3e2');
  assert.equal(brotherJohn.tabs.filter(tab => tab.lyric).length, 4);
  assert.ok(brotherJohn.tabs.every(tab => tab.lyric.includes('\n')));
  for (const tab of allTabs) {
    if (tab.lyric) assert.ok(tab.lyric.trim().length > 0, tab.label);
  }
});

test('la grille blues utilise les douze mesures standard', () => {
  assert.equal(api.BLUES_12_BARS.length, 12);
  assert.equal(api.BLUES_12_BARS.map(bar => bar.degree).join(' '), 'I I I I IV IV I I V IV I V');
  assert.equal(api.BLUES_12_BARS.map(bar => bar.key).join(' '), 'G G G G C C G G D C G D');
  assert.equal(api.BLUES_12_BARS[11].home, 'Draw 4');
  assert.equal(api.BLUES_12_BARS[11].turnaround, true);
  const bluesView = extract('function BluesView({', 'function BendTrainer()');
  assert.ok(bluesView.indexOf('React.createElement(TwelveBarDiagram') < bluesView.indexOf('Theorie blues'));
  const backingTrack = extract('function BackingTrack()', 'function getEffectiveSong');
  assert.match(backingTrack, /const PROG = \["G", "G", "G", "G", "C", "C", "G", "G", "D", "C", "G", "D"\]/);
});

test('la grille et les tablatures ont une mise en page compacte', () => {
  const diagram = extract('function TwelveBarDiagram()', 'function ThreeRhythmsSchema()');
  assert.match(diagram, /slice\(row \* 4, row \* 4 \+ 4\)/);
  assert.doesNotMatch(diagram, /overflowX|thead/);
  assert.match(html, /table-layout: fixed/);
  assert.doesNotMatch(html, /min-width: 900px/);
  assert.match(html, /#print-export \.tab-note/);
  const printSongs = extract('function PrintAllSongs', 'function SongsView');
  assert.match(printSongs, /size: "sm"/);
  assert.doesNotMatch(printSongs, /breakBefore: "page"|pageBreakBefore: "always"/);
  assert.match(printSongs, /fontSize: "16pt"/);
  assert.match(printSongs, /marginBottom: "2mm"/);
});

test('le niveau avancé et les morceaux personnels sont pris en compte', () => {
  const progress = {};
  for (const exercise of exercises) progress[exercise.id] = { status: 4 };
  for (const song of api.SONGS) progress[song.id] = { status: 4 };
  const session = api.computeSession(progress);
  assert.equal(session.niveauLabel, 'Avance');
  assert.equal(session.percentLevel, 100);
  const custom = { id: 'custom_test', title: 'Morceau test', niveau: 'Débutant', tabs: [] };
  progress[custom.id] = { status: 1 };
  const customSession = api.computeSession(progress, [custom]);
  assert.equal(customSession.blocks.find(block => block.type === 'application').song.id, custom.id);
  assert.ok(customSession.percentLevel < 100);
});

test('les fiches chanson sont sans lecteur et les contrôles accessibles sont présents', () => {
  assert.doesNotMatch(html, /function TabAudioPlayer|function Metronome\(|React\.createElement\(Metronome|Sons synthétisés|audio: true|lectures audio|defaultBpm/);
  assert.match(html, /function SimpleMetronome/);
  assert.match(html, /function BackingTrack/);
  assert.match(html, /className: "app-header"/);
  assert.match(html, /className: "app-main"/);
  assert.match(html, /role: "progressbar"/);
  assert.match(html, /"aria-pressed": tab === k/);
  assert.match(html, /Matériel : un harmonica diatonique 10 trous en Do/);
  const tabDisplay = extract('function TabDisplay({', 'function HarmonicaMap()');
  assert.doesNotMatch(tabDisplay, /audio|defaultBpm/);
});

test('les nouveaux composants React se rendent sans erreur', () => {
  const rootBlock = /    var root = ReactDOM\.createRoot\(document\.getElementById\("root"\)\);\n    root\.render\(React\.createElement\(App, null\)\);/;
  const script = inlineScript.replace(rootBlock, '    globalThis.__components = { App, BluesView, TabDisplay, TwelveBarDiagram }; return;').replace(/boot\(30\);/, '');
  assert.doesNotMatch(script, /var root = ReactDOM\.createRoot\(document\.getElementById\("root"\)\)/);
  let falseValue = false;
  const React = {
    Fragment: 'fragment',
    useState: initial => [initial === false ? falseValue : typeof initial === 'function' ? initial() : initial, () => {}],
    useEffect: () => {},
    useCallback: callback => callback,
    useRef: current => ({ current }),
    useId: () => 'test-title',
    createElement: (type, props, ...children) => ({ type, props: props || {}, children })
  };
  const renderContext = vm.createContext({ React, console, window: {}, document: {} });
  vm.runInContext(script, renderContext);
  vm.runInContext('startApp()', renderContext);
  const components = renderContext.__components;
  function render(node) {
    if (Array.isArray(node)) return node.map(render);
    if (!node || typeof node !== 'object') return node;
    if (typeof node.type === 'function') {
      const children = node.children.length <= 1 ? node.children[0] : node.children;
      return render(node.type({ ...node.props, children }));
    }
    return { ...node, children: render(node.children) };
  }
  function text(node) {
    if (Array.isArray(node)) return node.map(text).join(' ');
    if (!node || typeof node !== 'object') return String(node ?? '');
    return text(node.children);
  }
  function find(node, type) {
    if (Array.isArray(node)) return node.map(item => find(item, type)).find(Boolean);
    if (!node || typeof node !== 'object') return null;
    if (node.type === type) return node;
    return find(node.children, type);
  }
  function flatten(node) {
    return Array.isArray(node) ? node.flatMap(flatten) : [node];
  }
  function findClass(node, className) {
    if (Array.isArray(node)) return node.map(item => findClass(item, className)).find(Boolean);
    if (!node || typeof node !== 'object') return null;
    if (node.props && node.props.className === className) return node;
    return findClass(node.children, className);
  }
  const tab = api.parseTab("4 -4 10 8' 5o", '')[0];
  tab.lyric = 'Parole de test\nDeuxième ligne';
  const tabTree = render(components.TabDisplay({ tabs: [tab] }));
  assert.doesNotMatch(text(tabTree), /Sons synthétisés|▶ Lent|▶ Tempo|▶ Rapide/);
  assert.match(text(tabTree), /overblow/);
  assert.ok(!find(tabTree, 'input'));
  const lyricNode = findClass(tabTree, 'tab-lyric');
  assert.ok(lyricNode);
  assert.equal(lyricNode.props.style.whiteSpace, 'pre-line');
  assert.match(text(lyricNode), /Parole de test/);
  const compactTabTree = render(components.TabDisplay({ tabs: [tab], size: 'sm' }));
  const compactNote = findClass(compactTabTree, 'tab-note');
  assert.equal(compactNote.props.style.padding, '2px 4px');
  assert.equal(compactNote.props.style.minWidth, 22);
  const bluesTree = render(components.BluesView({
    progress: {},
    customLicks: [],
    customRiffs: [],
    onStatusChange: () => {},
    onNoteChange: () => {}
  }));
  const bluesTable = find(bluesTree, 'table');
  assert.ok(bluesTable);
  const bluesBody = find(bluesTable, 'tbody');
  const bluesRows = flatten(bluesBody.children).filter(node => node && node.type === 'tr');
  assert.equal(bluesRows.length, 3);
  for (const row of bluesRows) {
    assert.equal(flatten(row.children).filter(node => node && node.type === 'td').length, 4);
  }
  assert.ok(!find(bluesTable, 'thead'));
  assert.match(text(bluesTree), /Blues 12 mesures · 4 temps par mesure/);
  assert.match(text(bluesTree), /Turnaround/);
  falseValue = true;
  const appTree = render(components.App({}));
  assert.ok(find(appTree, 'header'));
  assert.ok(find(appTree, 'main'));
  assert.ok(find(appTree, 'nav'));
  assert.match(text(appTree), /Avant de commencer/);
  assert.match(text(appTree), /Arpège de Do en legato/);
  assert.doesNotMatch(text(appTree), /Sons synthétisés|▶ Lent|▶ Tempo|▶ Rapide/);
});

test('le workflow GitHub Pages assemble la V1 intacte et la V2', () => {
  const root = path.join(__dirname, '..');
  const workflow = fs.readFileSync(path.join(root, '.github', 'workflows', 'pages.yml'), 'utf8');
  const buildScript = fs.readFileSync(path.join(root, 'scripts', 'build-pages.mjs'), 'utf8');
  assert.match(workflow, /branches: \[main\]/);
  assert.match(workflow, /node-version: 22/);
  assert.match(workflow, /node --test tests\/\*\.test\.cjs/);
  assert.match(workflow, /npm --prefix v2 test/);
  assert.match(workflow, /npm --prefix v2 run build/);
  assert.match(workflow, /node scripts\/build-pages\.mjs/);
  assert.match(workflow, /actions\/configure-pages@v5/);
  assert.match(workflow, /enablement: true/);
  assert.match(workflow, /actions\/upload-pages-artifact@v3/);
  assert.match(workflow, /path: \.pages/);
  assert.match(workflow, /actions\/deploy-pages@v4/);
  assert.match(workflow, /pages: write/);
  assert.match(workflow, /id-token: write/);
  assert.match(buildScript, /cpSync\(source, output, \{ recursive: true \}\)/);
  assert.match(buildScript, /cpSync\(v2Build, join\(output, 'v2'\), \{ recursive: true \}\)/);
  assert.match(buildScript, /La copie V1 diffère de la source/);
  assert.ok(fs.existsSync(path.join(root, 'public', 'index.html')));
  assert.ok(fs.existsSync(path.join(root, 'v2', 'package.json')));
  assert.ok(!fs.existsSync(path.join(root, 'harmonica.html')));
  assert.ok(!fs.existsSync(path.join(root, 'netlify.toml')));
});
