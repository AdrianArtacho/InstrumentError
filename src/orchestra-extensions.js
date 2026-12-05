const stringSections = ['violin1', 'violin2', 'viola', 'cello', 'bass'];

export const ORCHESTRA_EXTENSIONS = [
  {
    id: 'xenakis-st48',
    composer: 'Iannis Xenakis',
    composerSort: 'Xenakis, Iannis',
    title: { de: 'ST/48-1,240162', en: 'ST/48-1,240162' },
    year: 1962,
    period: '1959–1962',
    scoring: {
      strings: stringSections,
      stringCounts: { violin1: 8, violin2: 8, viola: 6, cello: 6, bass: 4 },
      woodwinds: [
        { id: 'flute', count: 1 },
        { id: 'piccolo', count: 1 },
        { id: 'oboe', count: 2 },
        { id: 'clarinet', count: 1 },
        { id: 'bass-clarinet', count: 1 },
        { id: 'bassoon', count: 1 },
        { id: 'contrabassoon', count: 1 },
      ],
      brass: [
        { id: 'horn', count: 2 },
        { id: 'trumpet', count: 2 },
        { id: 'trombone', count: 2 },
      ],
      percussion: [
        { id: 'timpani', count: 1 },
        { id: 'percussion', count: 1, doubling: {
          de: 'Vibraphon, Marimba, vier Tomtoms, fünf Tempelblöcke und Holzblock',
          en: 'Vibraphone, marimba, four tom-toms, five temple blocks and woodblock',
        } },
      ],
      other: [],
    },
    sources: [{
      label: 'Boosey & Hawkes',
      url: 'https://www.boosey.com/cr/music/Iannis-Xenakis-ST-48-1-240162/5630',
    }],
    score: {
      label: 'Boosey & Hawkes · Online Score',
      url: 'https://www.boosey.com/cr/perusals/score?id=38939',
    },
    notes: {
      de: 'Der Verlag nennt 48 Spielende, darunter 32 Streicherinnen und Streicher mit genauer Verteilung auf die fünf Gruppen. Die Online-Partitur erfordert eine Anmeldung.',
      en: 'The publisher specifies 48 players, including 32 strings with a fixed distribution across the five sections. The online score requires sign-in.',
    },
  },
  {
    id: 'moussa-kammerkonzert',
    composer: 'Samy Moussa',
    composerSort: 'Moussa, Samy',
    title: { de: 'Kammerkonzert', en: 'Kammerkonzert (Chamber Concerto)' },
    year: 2006,
    period: '2006 / 2008',
    scoring: {
      strings: stringSections,
      stringCounts: { violin1: 1, violin2: 1, viola: 1, cello: 1, bass: 1 },
      stringCountKind: 'minimum',
      woodwinds: [
        { id: 'flute', count: 1, doubling: { de: 'Auch Piccolo und optional Bassflöte', en: 'Also piccolo and optional bass flute' } },
        { id: 'oboe', count: 1 },
        { id: 'eb-clarinet', count: 1, doubling: { de: 'Auch Klarinette in B', en: 'Also B♭ clarinet' } },
        { id: 'bass-clarinet', count: 1, doubling: { de: 'Auch Klarinette in B', en: 'Also B♭ clarinet' } },
        { id: 'bassoon', count: 1 },
      ],
      brass: [
        { id: 'horn', count: 1, doubling: { de: 'in F', en: 'in F' } },
        { id: 'trumpet', count: 1, doubling: { de: 'in C, auch Piccolotrompete ad libitum', en: 'in C, also piccolo trumpet ad libitum' } },
        { id: 'trombone', count: 1 },
      ],
      percussion: [
        { id: 'percussion', count: 2, doubling: {
          de: 'Zwei große Trommeln, kleine Trommel, Tamtam, China-Becken, Holzblock, Pauke, Vibraphon, Crotales und Glockenspiel',
          en: 'Two bass drums, snare drum, tam-tam, China cymbal, woodblock, timpano, vibraphone, crotales and glockenspiel',
        } },
      ],
      other: [{ id: 'piano', count: 1 }],
    },
    sources: [{
      label: 'Samy Moussa · Kammerkonzert',
      url: 'https://www.samymoussa.com/works/kammerkonzert',
    }],
    score: {
      label: 'Samy Moussa · Materials for hire',
      url: 'https://www.samymoussa.com/works/kammerkonzert#access',
    },
    notes: {
      de: 'Komponiert 2006, revidiert 2008. Der Komponist gibt hier eine Mindestbesetzung für die Streicher an: eine Person je Gruppe. Die Werkseite verlinkt eine Aufnahme und nennt den Kontakt für das Leihmaterial.',
      en: 'Composed in 2006, revised in 2008. The composer specifies a minimum string complement of one player per section. The work page offers a recording and lists where to hire the materials.',
    },
  },
];
