const STRINGS = ['violin1', 'violin2', 'viola', 'cello', 'bass'];
const text = (de, en = de) => ({ de, en });
const source = (label, url) => ({ label, url });
const imslp = page => source('IMSLP', 'https://imslp.org/wiki/' + page);
const part = (id, count, doubling) => ({
  id,
  ...(count !== undefined ? { count } : {}),
  ...(doubling ? { doubling } : {}),
});
const scoring = (woodwinds, brass, percussion = [], other = [], stringCounts) => ({
  strings: STRINGS, woodwinds, brass, percussion, other, ...(stringCounts ? { stringCounts } : {}),
});
const tim = () => part('timpani', 1);
const pairs = (firstFlute = 2) => [part('flute', firstFlute), part('oboe', 2), part('clarinet', 2), part('bassoon', 2)];
const beethoven = 'Ludwig van Beethoven';
const mozart = 'Wolfgang Amadeus Mozart';
const bsoBeethoven = source('Boston Symphony Orchestra', 'https://www.bso.org/works/beethoven-the-nine-symphonies');

// Counts on winds/brass indicate scored parts. A doubler isn't entered again as a
// separate chair. Percussion counts appear only for a documented player allocation.
// Ordinary string sections are shown as groups unless the cited score gives counts.
export const ORCHESTRA_WORKS = [
  {
    id: 'mozart-31', composer: mozart, composerSort: 'Mozart', year: 1778,
    title: text('Sinfonie Nr. 31 D-Dur, KV 297 „Pariser“', 'Symphony No. 31 in D major, K. 297, “Paris”'),
    scoring: scoring(pairs(), [part('horn', 2), part('trumpet', 2)], [tim()]),
    notes: text('Violoncello und Kontrabass teilen die Bassstimme. Die Partitur nennt keine Spielerzahl für diese Gruppen.',
      'Cellos and double basses share a bass line. The score does not give a headcount for these sections.'),
    sources: [source('King’s College London · Musical Works Catalogue', 'https://mmc.kdl.kcl.ac.uk/entities/musical-work/mozart-wolfgang-amadeus-k297-symphony-d-major-paris/')],
    score: imslp('Symphony_No.31_(Mozart,_Wolfgang_Amadeus)'),
  },
  {
    id: 'mozart-40', composer: mozart, composerSort: 'Mozart', year: 1788,
    title: text('Sinfonie Nr. 40 g-Moll, KV 550', 'Symphony No. 40 in G minor, K. 550'),
    scoring: scoring([part('flute', 1), part('oboe', 2), part('bassoon', 2)], [part('horn', 2)]),
    notes: text('Erstfassung. In der späteren Fassung kommen zwei Klarinetten hinzu; Mozart überarbeitete dafür auch die Oboenstimmen.',
      'First version. Mozart added two clarinets and revised the oboe parts in the later version.'),
    sources: [source('Bärenreiter · first version', 'https://www.barenreiter.co.uk/symphony-no-40-in-g-minor-k-550-full-score-first-version-without-clarinets.html')],
    score: imslp('Symphony_No.40,_K.550_(Mozart,_Wolfgang_Amadeus)'),
  },
  {
    id: 'haydn-104', composer: 'Joseph Haydn', composerSort: 'Haydn', year: 1795,
    title: text('Sinfonie Nr. 104 D-Dur, Hob. I:104 „London“', 'Symphony No. 104 in D major, Hob. I:104, “London”'),
    scoring: scoring(pairs(), [part('horn', 2), part('trumpet', 2)], [tim()]),
    sources: [
      source('Henle · Urtext', 'https://www.henle.de/en/Symphony-D-major-Hob.-I-104-London-Symphony/HN-9072'),
      source('Los Angeles Philharmonic', 'https://www.laphil.com/works/symphony-no-104-london'),
    ],
    score: imslp('Symphony_No.104_(Haydn,_Joseph)'),
  },
  {
    id: 'beethoven-4', composer: beethoven, composerSort: 'Beethoven', year: 1806,
    title: text('Sinfonie Nr. 4 B-Dur, op. 60', 'Symphony No. 4 in B♭ major, Op. 60'),
    scoring: scoring(pairs(1), [part('horn', 2), part('trumpet', 2)], [tim()]),
    sources: [source('Eastman School of Music', 'https://www.esm.rochester.edu/beethoven/symphony-no-4/'), bsoBeethoven],
    score: imslp('Symphony_No.4,_Op.60_(Beethoven,_Ludwig_van)'),
  },
  {
    id: 'beethoven-5', composer: beethoven, composerSort: 'Beethoven', year: 1808, period: '1804–1808',
    title: text('Sinfonie Nr. 5 c-Moll, op. 67', 'Symphony No. 5 in C minor, Op. 67'),
    scoring: scoring([...pairs(), part('piccolo', 1), part('contrabassoon', 1)],
      [part('horn', 2), part('trumpet', 2), part('trombone', 3)], [tim()]),
    notes: text('Piccolo, Kontrafagott und Posaunen treten erst im Finale hinzu.',
      'Piccolo, contrabassoon and trombones enter only in the finale.'),
    sources: [
      source('Beethoven-Haus Bonn · Werkdaten', 'https://www.beethoven.de/de/work/view/6260401733894144/Sinfonie%2BNr.%2B5%2B%28c-Moll%29%2Bop.%2B67'),
      source('Boston Baroque', 'https://baroque.boston/beethoven-symphony-no-5'),
    ],
    score: imslp('Symphony_No.5,_Op.67_(Beethoven,_Ludwig_van)'),
  },
  {
    id: 'beethoven-9', composer: beethoven, composerSort: 'Beethoven', year: 1824, period: '1822–1824',
    title: text('Sinfonie Nr. 9 d-Moll, op. 125', 'Symphony No. 9 in D minor, Op. 125'),
    scoring: scoring([...pairs(), part('piccolo', 1), part('contrabassoon', 1)],
      [part('horn', 4), part('trumpet', 2), part('trombone', 3)],
      [tim(), part('triangle'), part('cymbals'), part('bass-drum')],
      [part('soprano', 1), part('alto', 1), part('tenor', 1), part('bass-voice', 1), part('mixed-chorus')]),
    notes: text('Vier Gesangssolist:innen und gemischter Chor kommen im Finale hinzu.',
      'Four vocal soloists and mixed chorus enter in the finale.'),
    sources: [bsoBeethoven],
    score: source('Staatsbibliothek zu Berlin · Autograph', 'https://staatsbibliothek-berlin.de/die-staatsbibliothek/abteilungen/musik/sammlungen/bestaende/l-van-beethoven-9-sinfonie/digitale-abbildungen'),
  },
  {
    id: 'berlioz-fantastique', composer: 'Hector Berlioz', composerSort: 'Berlioz', year: 1830,
    title: text('Symphonie fantastique, op. 14', 'Symphonie fantastique, Op. 14'),
    scoring: scoring([part('flute', 2, text('Flöte II auch Piccolo', 'Flute II also plays piccolo')),
      part('oboe', 2, text('Oboe II auch Englischhorn', 'Oboe II also plays English horn')),
      part('clarinet', 2, text('Klarinette I auch Es-Klarinette', 'Clarinet I also plays E♭ clarinet')), part('bassoon', 4)],
    [part('horn', 4), part('trumpet', 2), part('cornet', 2), part('trombone', 3), part('ophicleide', 2)],
    [part('timpani', 4), part('bass-drum'), part('snare-drum'), part('cymbals'), part('bells')],
    [part('harp', 4)]),
    notes: text('Zwei Harfenstimmen; die kritische Ausgabe nennt mindestens vier Harfen dafür. Die zwei Trompeten- und zwei Kornettstimmen sind getrennt gezählt. Ophikleiden werden heute oft durch Tuben ersetzt.',
      'There are two harp parts; the critical edition calls for at least four harps to play them. The two trumpet and two cornet parts are counted separately. Tubas often replace the ophicleides today.'),
    sources: [
      source('Bärenreiter · New Berlioz Edition', 'https://www.barenreiter.co.uk/prefaces/9790006473496_Innenansicht.pdf'),
      source('Orchestre de Paris · Instrumentation', 'https://medias.orchestredeparis.com/pdfs/berlioz.pdf#page=15'),
    ],
    score: imslp('Symphonie_fantastique,_H_48_(Berlioz,_Hector)'),
  },
  {
    id: 'brahms-4', composer: 'Johannes Brahms', composerSort: 'Brahms', year: 1885, period: '1884–1885',
    title: text('Sinfonie Nr. 4 e-Moll, op. 98', 'Symphony No. 4 in E minor, Op. 98'),
    scoring: scoring([
      part('flute', 2, text('Flöte II auch Piccolo', 'Flute II also plays piccolo')),
      part('oboe', 2), part('clarinet', 2), part('bassoon', 2), part('contrabassoon', 1),
    ], [part('horn', 4), part('trumpet', 2), part('trombone', 3)], [tim(), part('triangle')]),
    notes: text('Die Triangel spielt nur im dritten Satz, die Posaunen nur im Finale.',
      'The triangle plays only in the third movement and the trombones only in the finale.'),
    sources: [source('The Cleveland Orchestra', 'https://www.clevelandorchestra.com/works/brahms-symphony-no-4')],
    score: imslp('Symphony_No.4,_Op.98_(Brahms,_Johannes)'),
  },
  {
    id: 'tchaikovsky-6', composer: 'Pyotr Ilyich Tchaikovsky', composerSort: 'Tchaikovsky', year: 1893,
    title: text('Sinfonie Nr. 6 h-Moll, op. 74 „Pathétique“', 'Symphony No. 6 in B minor, Op. 74, “Pathétique”'),
    scoring: scoring([
      part('flute', 3, text('Flöte III wechselt zum Piccolo', 'Flute III switches to piccolo')),
      part('oboe', 2), part('clarinet', 2), part('bassoon', 2),
    ], [part('horn', 4), part('trumpet', 2), part('trombone', 3), part('tuba', 1)],
    [tim(), part('cymbals'), part('bass-drum'), part('tam-tam')]),
    notes: text('Das Tam-Tam ist ad libitum. Die Besetzung folgt der Werkdokumentation, nicht Ersatzlösungen für einzelne Aufführungen.',
      'The tam-tam is ad libitum. The scoring follows the work documentation, rather than substitutions in individual performances.'),
    sources: [source('Tchaikovsky Research', 'https://en.tchaikovsky-research.net/pages/Symphony_No._6')],
    score: imslp('Symphony_No.6,_Op.74_(Tchaikovsky,_Pyotr)'),
  },
  {
    id: 'dvorak-9', composer: 'Antonín Dvořák', composerSort: 'Dvořák', year: 1893,
    title: text('Sinfonie Nr. 9 e-Moll, op. 95 „Aus der Neuen Welt“', 'Symphony No. 9 in E minor, Op. 95, “From the New World”'),
    scoring: scoring([
      part('flute', 2, text('Flöte II auch Piccolo', 'Flute II also plays piccolo')),
      part('oboe', 2, text('Oboe II auch Englischhorn', 'Oboe II also plays English horn')),
      part('clarinet', 2), part('bassoon', 2),
    ], [part('horn', 4), part('trumpet', 2), part('trombone', 3), part('tuba', 1)],
    [tim(), part('triangle'), part('cymbals')]),
    sources: [
      source('Antonín Dvořák · Werkkatalog', 'https://www.antonin-dvorak.cz/en/work/symphony-no-9/'),
      source('The Cleveland Orchestra · Wechselinstrumente', 'https://www.clevelandorchestra.com/works/symphony-no-9-from-the-new-world-'),
    ],
    score: imslp('Symphony_No.9,_Op.95_(Dvořák,_Antonín_Leopold)'),
  },
  {
    id: 'debussy-faune', composer: 'Claude Debussy', composerSort: 'Debussy', year: 1894, period: '1891–1894',
    title: text('Prélude à l’après-midi d’un faune, CD 87', 'Prelude to the Afternoon of a Faun, CD 87'),
    scoring: scoring([part('flute', 3), part('oboe', 2), part('english-horn', 1), part('clarinet', 2), part('bassoon', 2)],
      [part('horn', 4)], [part('crotales')], [part('harp', 2)]),
    notes: text('Die antiken Zimbeln (Crotales) sind gestimmt.',
      'The antique cymbals (crotales) are pitched.'),
    sources: [
      source('Bibliothèque nationale de France · Werkdaten', 'https://catalogue.bnf.fr/ark:/12148/cb13911386z'),
      source('Fort Worth Symphony Orchestra', 'https://fwsymphony.org/program-notes/debussy-claude-prélude-à-l-après-midi-d-un-faune'),
    ],
    score: source('University of North Texas · Fromont', 'https://digital.library.unt.edu/ark:/67531/metadc11081/'),
  },
  {
    id: 'strauss-heldenleben', composer: 'Richard Strauss', composerSort: 'Strauss', year: 1898, period: '1897–1898',
    title: text('Ein Heldenleben, op. 40', 'Ein Heldenleben (A Hero’s Life), Op. 40'),
    scoring: scoring([part('flute', 3), part('piccolo', 1),
      part('oboe', 4, text('Oboe IV wechselt zum Englischhorn', 'Oboe IV switches to English horn')),
      part('clarinet', 2), part('eb-clarinet', 1), part('bass-clarinet', 1), part('bassoon', 3), part('contrabassoon', 1)],
    [part('horn', 8), part('trumpet', 5), part('trombone', 3), part('tenor-tuba', 1), part('bass-tuba', 1)],
    [tim(), part('triangle'), part('cymbals'), part('bass-drum'), part('snare-drum'), part('tenor-drum'), part('tam-tam')],
    [part('harp', 2)], { violin1: 16, violin2: 16, viola: 12, cello: 12, bass: 8 }),
    notes: text('Die Zahlen der Streicher stammen aus der Besetzungsübersicht der Partitur. Drei der fünf Trompeten spielen stellenweise hinter der Szene; das Violinsolo gehört zur ersten Violingruppe.',
      'String counts come from the score’s instrumentation table. Three of the five trumpets play offstage at points; the violin solo belongs to the first violin section.'),
    sources: [
      source('Boston Symphony Orchestra', 'https://www.bso.org/works/strauss-ein-heldenleben'),
      source('Partitur · Besetzungsübersicht', 'https://s9.imslp.org/files/imglnks/usimg/3/3e/IMSLP19168-PMLP04982-Strauss_-_Ein_Heldenleben%2C_Op._40_%28orch._score%29.pdf'),
    ],
    score: imslp('Ein_Heldenleben,_Op.40_(Strauss,_Richard)'),
  },
  {
    id: 'mahler-4', composer: 'Gustav Mahler', composerSort: 'Mahler', year: 1901, period: '1899–1901',
    title: text('Sinfonie Nr. 4 G-Dur', 'Symphony No. 4 in G major'),
    scoring: scoring([
      part('flute', 4, text('Flöten III und IV auch Piccoli', 'Flutes III and IV also play piccolos')),
      part('oboe', 3, text('Oboe III auch Englischhorn', 'Oboe III also plays English horn')),
      part('clarinet', 3, text('Klarinette II auch Es-Klarinette; III auch Bassklarinette', 'Clarinet II also plays E♭ clarinet; III also plays bass clarinet')),
      part('bassoon', 3, text('Fagott III auch Kontrafagott', 'Bassoon III also plays contrabassoon')),
    ], [part('horn', 4), part('trumpet', 3)], [
      tim(), part('bass-drum'), part('cymbals'), part('glockenspiel'), part('sleigh-bells'), part('tam-tam'), part('triangle'),
    ], [part('harp', 1), part('soprano', 1)]),
    notes: text('Gezeigt wird die revidierte Universal Edition (2021): eine Harfe und vier Schlagzeuger:innen neben der Pauke. Der Werkkatalog Mahler-Online nennt zwei Harfen und zwei Glockenspiele. Das Violinsolo im zweiten Satz verwendet Skordatur.',
      'The diagram follows Universal Edition’s 2021 edition: one harp and four percussionists in addition to timpani. The Mahler-Online work catalogue lists two harps and two glockenspiels. The solo violin uses scordatura in the second movement.'),
    sources: [
      source('ÖAW · Mahler-Online', 'https://acdh-ch.pages.oeaw.ac.at/muwi/mahler-mei/mahler-wv-static/GMW_037.html'),
      source('Universal Edition · revidierte Neuausgabe (2021)', 'https://www.universaledition.com/en/Works/Symphony-No.-4/P0063601'),
    ],
    score: imslp('Symphony_No.4,_GMW_37_(Mahler,_Gustav)'),
  },
  {
    id: 'stravinsky-rite', composer: 'Igor Stravinsky', composerSort: 'Stravinsky', year: 1913, period: '1911–1913',
    title: text('Le Sacre du printemps', 'Le Sacre du printemps (The Rite of Spring)'),
    scoring: scoring([
      part('flute', 3, text('Flöte III auch Piccolo', 'Flute III also plays piccolo')),
      part('piccolo', 1), part('alto-flute', 1),
      part('oboe', 4, text('Oboe IV auch Englischhorn', 'Oboe IV also plays English horn')), part('english-horn', 1),
      part('clarinet', 3, text('Klarinette III auch Bassklarinette', 'Clarinet III also plays bass clarinet')),
      part('d-clarinet', 1, text('auch Es-Klarinette', 'also plays E♭ clarinet')), part('bass-clarinet', 1),
      part('bassoon', 4, text('Fagott IV auch Kontrafagott', 'Bassoon IV also plays contrabassoon')), part('contrabassoon', 1),
    ], [part('horn', 8, text('Hörner VII und VIII auch Wagnertuben', 'Horns VII and VIII also play Wagner tubas')),
      part('trumpet', 4, text('Trompete IV auch Basstrompete', 'Trumpet IV also plays bass trumpet')),
      part('piccolo-trumpet', 1), part('trombone', 3), part('tuba', 2)],
    [part('timpani', 2), part('crotales'), part('cymbals'), part('tam-tam'), part('triangle'), part('guiro'), part('bass-drum'), part('tambourine')]),
    notes: text('Gezeigt wird die Besetzung der von Boosey & Hawkes veröffentlichten Revision von 1947; 1913 bezeichnet die Vollendung des ursprünglichen Werks. Vier Schlagzeuger:innen spielen die übrigen Instrumente neben zwei Paukenstimmen.',
      'This is the scoring of the 1947 revision published by Boosey & Hawkes; 1913 is the completion year of the original work. Four percussionists share the remaining instruments alongside two timpani parts.'),
    sources: [source('Boosey & Hawkes · 1947 revision', 'https://www.boosey.com/pages/cr/catalogue/cat_detail?&langid=1&musicid=5253')],
    score: source('Boosey & Hawkes · online score', 'https://www.boosey.com/cr/perusals/score?id=10556'),
  },
];
