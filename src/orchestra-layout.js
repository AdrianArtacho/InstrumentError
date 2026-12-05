const INSTRUMENTS = {
  violin1: ['1. Violinen', 'First violins'],
  violin2: ['2. Violinen', 'Second violins'],
  violins: ['Violinen gesamt', 'Violins combined'],
  viola: ['Violen', 'Violas'],
  cello: ['Violoncelli', 'Cellos'],
  bass: ['Kontrabässe', 'Double basses'],
  piccolo: ['Piccoloflöte', 'Piccolo'],
  flute: ['Flöte', 'Flute'],
  'alto-flute': ['Altflöte', 'Alto flute'],
  oboe: ['Oboe', 'Oboe'],
  'oboe-damore': ['Oboe d’amore', 'Oboe d’amore'],
  'english-horn': ['Englischhorn', 'English horn'],
  heckelphone: ['Heckelphon', 'Heckelphone'],
  clarinet: ['Klarinette', 'Clarinet'],
  'eb-clarinet': ['Es-Klarinette', 'E♭ clarinet'],
  'd-clarinet': ['D-Klarinette', 'D clarinet'],
  'bass-clarinet': ['Bassklarinette', 'Bass clarinet'],
  'basset-horn': ['Bassetthorn', 'Basset horn'],
  bassoon: ['Fagott', 'Bassoon'],
  contrabassoon: ['Kontrafagott', 'Contrabassoon'],
  saxophone: ['Saxophon', 'Saxophone'],
  'alto-saxophone': ['Altsaxophon', 'Alto saxophone'],
  'tenor-saxophone': ['Tenorsaxophon', 'Tenor saxophone'],
  horn: ['Horn', 'Horn'],
  trumpet: ['Trompete', 'Trumpet'],
  'bass-trumpet': ['Basstrompete', 'Bass trumpet'],
  'piccolo-trumpet': ['Piccolotrompete', 'Piccolo trumpet'],
  cornet: ['Kornett', 'Cornet'],
  trombone: ['Posaune', 'Trombone'],
  'alto-trombone': ['Altposaune', 'Alto trombone'],
  'tenor-trombone': ['Tenorposaune', 'Tenor trombone'],
  'bass-trombone': ['Bassposaune', 'Bass trombone'],
  'contrabass-trombone': ['Kontrabassposaune', 'Contrabass trombone'],
  tuba: ['Tuba', 'Tuba'],
  'bass-tuba': ['Basstuba', 'Bass tuba'],
  'tenor-tuba': ['Tenortuba', 'Tenor tuba'],
  'wagner-tuba': ['Wagnertuba', 'Wagner tuba'],
  ophicleide: ['Ophikleide', 'Ophicleide'],
  euphonium: ['Euphonium', 'Euphonium'],
  timpani: ['Pauken', 'Timpani'],
  percussion: ['Schlagwerk', 'Percussion'],
  triangle: ['Triangel', 'Triangle'],
  cymbals: ['Becken', 'Cymbals'],
  'suspended-cymbal': ['Hängebecken', 'Suspended cymbal'],
  'antique-cymbals': ['Antike Zimbeln', 'Antique cymbals'],
  crotales: ['Crotales', 'Crotales'],
  'bass-drum': ['Große Trommel', 'Bass drum'],
  'snare-drum': ['Kleine Trommel', 'Snare drum'],
  'side-drum': ['Kleine Trommel', 'Side drum'],
  'tenor-drum': ['Tenortrommel', 'Tenor drum'],
  'field-drum': ['Rührtrommel', 'Field drum'],
  tambourine: ['Tamburin', 'Tambourine'],
  castanets: ['Kastagnetten', 'Castanets'],
  guiro: ['Güiro', 'Güiro'],
  tamtam: ['Tamtam', 'Tam-tam'],
  'tam-tam': ['Tamtam', 'Tam-tam'],
  gong: ['Gong', 'Gong'],
  bells: ['Glocken', 'Bells'],
  'tubular-bells': ['Röhrenglocken', 'Tubular bells'],
  'sleigh-bells': ['Schellen', 'Sleigh bells'],
  glockenspiel: ['Glockenspiel', 'Glockenspiel'],
  xylophone: ['Xylophon', 'Xylophone'],
  vibraphone: ['Vibraphon', 'Vibraphone'],
  marimba: ['Marimba', 'Marimba'],
  rattle: ['Ratsche', 'Rattle'],
  anvil: ['Amboss', 'Anvil'],
  whip: ['Peitsche', 'Whip'],
  harp: ['Harfe', 'Harp'],
  celesta: ['Celesta', 'Celesta'],
  piano: ['Klavier', 'Piano'],
  organ: ['Orgel', 'Organ'],
  harmonium: ['Harmonium', 'Harmonium'],
  harpsichord: ['Cembalo', 'Harpsichord'],
  mandolin: ['Mandoline', 'Mandolin'],
  guitar: ['Gitarre', 'Guitar'],
  'solo-violin': ['Solovioline', 'Solo violin'],
  'solo-cello': ['Solocello', 'Solo cello'],
  'solo-piano': ['Soloklavier', 'Solo piano'],
  'offstage-trumpet': ['Trompete hinter der Bühne', 'Offstage trumpet'],
  'offstage-brass': ['Blechbläser hinter der Bühne', 'Offstage brass'],
  narrator: ['Sprecherstimme', 'Narrator'],
  chorus: ['Chor', 'Choir'],
  'childrens-chorus': ['Kinderchor', 'Children’s choir'],
  'mixed-chorus': ['Gemischter Chor', 'Mixed choir'],
  'womens-chorus': ['Frauenchor', 'Women’s choir'],
  'male-chorus': ['Männerchor', 'Men’s choir'],
  'voice-soprano': ['Sopran solo', 'Solo soprano'],
  'voice-alto': ['Alt solo', 'Solo alto'],
  'voice-tenor': ['Tenor solo', 'Solo tenor'],
  'voice-bass': ['Bass solo', 'Solo bass'],
  soprano: ['Sopran solo', 'Solo soprano'],
  alto: ['Alt solo', 'Solo alto'],
  tenor: ['Tenor solo', 'Solo tenor'],
  'bass-voice': ['Bass solo', 'Solo bass'],
};

const COPY = {
  de: {
    diagram: 'Schematische Bühnenanordnung', percussion: 'Pauken und Schlagwerk', brass: 'Blechbläser',
    woodwinds: 'Holzbläser', other: 'Weitere Instrumente und Stimmen', strings: 'Streicher',
    conductor: 'Dirigat', audience: 'Publikumsseite', count: 'Anzahl',
    note: 'Die Anordnung dient der Orientierung; Sitzordnungen variieren. Die Zahlen bei Bläsern und weiteren Instrumenten beziehen sich auf die angegebene Besetzung.',
    stringUnknown: 'Streichergruppen ohne Zahl: Die Spielerzahl wird hier nicht angegeben.',
    stringDocumented: 'Die Zahlen bei den Streichern gelten für die gewählte Aufführung. Die übrigen Gruppen zeigen die Partiturbesetzung.',
    stringScored: 'Die Streicherzahlen stammen aus der Partitur oder einer ausdrücklichen Besetzungsangabe.',
    stringMinimum: 'Das Zeichen ≥ kennzeichnet die Mindestbesetzung pro Streichergruppe.',
  },
  en: {
    diagram: 'Schematic orchestra layout', percussion: 'Timpani and percussion', brass: 'Brass',
    woodwinds: 'Woodwinds', other: 'Other instruments and voices', strings: 'Strings',
    conductor: 'Conductor', audience: 'Audience side', count: 'Count',
    note: 'This is a guide to the sections; actual seating varies. Counts for winds and other instruments come from the listed scoring.',
    stringUnknown: 'No count is shown where the number of string players is unspecified.',
    stringDocumented: 'String counts apply to the selected performance. The other sections show the score’s instrumentation.',
    stringScored: 'These string counts come from the score or an explicit statement of the forces.',
    stringMinimum: 'A ≥ sign marks the minimum number of players per string section.',
  },
};

const html = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

function localized(value, language) {
  return typeof value === 'string' ? value : value?.[language] ?? value?.en ?? value?.de ?? '';
}

export function orchestraInstrumentName(id, language = 'de') {
  return INSTRUMENTS[id]?.[language === 'en' ? 1 : 0] ?? id.replaceAll('-', ' ');
}

function seatDots(count) {
  return Number.isInteger(count) && count > 0 && count <= 32
    ? `<span class="orchestra-plan-dots" aria-hidden="true">${'<i></i>'.repeat(count)}</span>`
    : '';
}

function tile(item, language, strings) {
  const { count } = COPY[language];
  const name = localized(item.label, language) || orchestraInstrumentName(item.id, language);
  const known = item.count !== undefined && item.count !== null && item.count !== '';
  const doubling = localized(item.doubling, language);
  const quantity = Array.isArray(item.count) ? item.count.join('–') : item.count;
  return `<li class="orchestra-plan-tile">
    <span class="orchestra-plan-tile-top">
      <span class="orchestra-plan-tile-name">${html(name)}</span>
      ${known ? `<span class="orchestra-plan-count"><span class="sr-only">${count}: </span>${item.minimum ? '≥' : ''}${html(quantity)}</span>` : ''}
    </span>
    ${strings && !item.minimum ? seatDots(item.count) : ''}
    ${doubling ? `<span class="orchestra-plan-doubling">${html(doubling)}</span>` : ''}
  </li>`;
}

function section(id, entries, language) {
  if (!entries?.length) return '';
  const title = COPY[language][id];
  return `<div class="orchestra-plan-zone orchestra-plan-zone--${id}">
    <p class="orchestra-plan-zone-label">${title}</p>
    <ul class="orchestra-plan-tiles" aria-label="${title}">${entries.map(item => tile(item, language, id === 'strings')).join('')}</ul>
  </div>`;
}

export function renderOrchestraLayout(work, { language = 'de', performance = null } = {}) {
  const lang = language === 'en' ? 'en' : 'de';
  const copy = COPY[lang];
  const { scoring } = work;
  const counts = performance ? performance.strings ?? {} : scoring.stringCounts ?? {};
  const minimum = !performance && scoring.stringCountKind === 'minimum';
  const strings = (scoring.strings ?? []).map(id => ({ id, count: counts[id], minimum }));
  const totalViolins = counts.violins ?? counts.violinTotal;
  if (totalViolins != null && counts.violin1 == null && counts.violin2 == null) {
    strings.push({ id: 'violins', count: totalViolins });
  }
  const stringsNote = performance ? copy.stringDocumented
    : minimum ? copy.stringMinimum
    : strings.some(item => item.count != null) ? copy.stringScored : copy.stringUnknown;
  return `<figure class="orchestra-plan">
    <figcaption class="orchestra-plan-caption">
      <strong>${copy.diagram}</strong> <span>${copy.note}</span>
    </figcaption>
    <div class="orchestra-plan-stage">
      <svg class="orchestra-plan-stage-lines" viewBox="0 0 900 440" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d="M25 14H875V174Q875 354 450 420Q25 354 25 174Z"/>
        <path d="M43 40H857V170Q857 337 450 396Q43 337 43 170Z"/>
        <path d="M73 198Q450 337 827 198"/>
      </svg>
      <div class="orchestra-plan-sections">
        ${section('percussion', scoring.percussion, lang)}
        ${section('brass', scoring.brass, lang)}
        ${section('woodwinds', scoring.woodwinds, lang)}
        ${section('other', scoring.other, lang)}
        ${section('strings', strings, lang)}
      </div>
      <p class="orchestra-plan-podium"><span aria-hidden="true"></span>${copy.conductor}</p>
      <p class="orchestra-plan-audience">${copy.audience}</p>
    </div>
    ${strings.length ? `<p class="orchestra-plan-footnote">${stringsNote}</p>` : ''}
  </figure>`;
}
