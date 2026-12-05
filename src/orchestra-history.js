// Counts refer to players in the named performance or ensemble; they are
// evidence about historical practice, separate from a work's scored forces.
const FERRAGUTO = 'https://ecommons.cornell.edu/server/api/core/bitstreams/6341bc80-5879-4a26-9499-b469b2d1db48/content';
const FOURTH_TABLE = { label: 'Mark Ferraguto · Cornell, Tabelle / Table 3.2', url: FERRAGUTO + '#page=148' };

export const ORCHESTRA_PERFORMANCES = {
  'mozart-31': [
    {
      id: 'paris-concert-spirituel-1778',
      title: { de: '18. Juni 1778 · Concert spirituel, Paris', en: '18 June 1778 · Concert spirituel, Paris' },
      strings: { violin1: 11, violin2: 11, viola: 5, cello: 8, bass: 5 },
      note: {
        de: 'Ensemblebesetzung zur Zeit der Uraufführung nach dem Pariser Almanach von 1779, ausgewertet von Neal Zaslaw. Eine Anwesenheitsliste für den Abend und der genaue Sitzplan sind nicht belegt.',
        en: 'The ensemble roster around the premiere, as reported by Neal Zaslaw from the 1779 Paris almanac. It does not establish who played that evening or where they sat.',
      },
      source: {
        label: 'Neal Zaslaw · Mozart’s Symphonies',
        url: 'https://christermalmberg.se/documents/musik/klassiskt/mozart/mozart_verk_symfonier_zaslaw_skivkommentarer_eng.php',
      },
    },
  ],
  'beethoven-4': [
    {
      id: 'lobkowitz-1807',
      title: { de: 'Anfang März 1807 · Palais Lobkowitz, Wien', en: 'Early March 1807 · Lobkowitz Palace, Vienna' },
      strings: { violin1: [6, 8], violin2: [4, 8], viola: 4, cello: [3, 4], bass: [3, 4] },
      note: {
        de: 'Rekonstruktion der frühen Wiener Aufführung im Eroicasaal anhand erhaltener Stimmen und Archivbelege. Die Spannweiten zeigen die Unsicherheit der Schätzung.',
        en: 'Reconstruction of the early Vienna performance in the Eroicasaal from surviving parts and archival documents. The ranges show how uncertain the numbers are.',
      },
      source: FOURTH_TABLE,
    },
    {
      id: 'university-hall-1807',
      title: { de: '27. Dezember 1807 · Universitätssaal, Wien', en: '27 December 1807 · University Hall, Vienna' },
      strings: { violin1: 13, violin2: 12, viola: 7, cello: 6, bass: 4 },
      note: {
        de: 'Ferragutos Rekonstruktion einer Aufführung der Wiener Liebhaberkonzerte mit Berufsmusikern und Amateuren. Die angegebenen Zahlen sind keine Vorschrift der Partitur.',
        en: 'Ferraguto’s reconstruction of the performance in Vienna’s Amateur Concerts series, which brought together professional and amateur players. These are numbers for that concert, not a score requirement.',
      },
      source: FOURTH_TABLE,
    },
    {
      id: 'redoutensaal-1825',
      title: { de: '4. April 1825 · Großer Redoutensaal, Wien', en: '4 April 1825 · Grand Redoutensaal, Vienna' },
      strings: { violin1: 20, violin2: 20, viola: 12, cello: 10, bass: 8 },
      note: {
        de: 'Rekonstruktion aus Erinnerungen des Archivars der Gesellschaft der Musikfreunde. Ferraguto nimmt für dieses Konzert auch doppelt besetzte Bläser und Pauken an. Die Grafik übernimmt nur die Streicherzahlen.',
        en: 'Reconstruction based on the recollections of the Gesellschaft der Musikfreunde’s archivist. Ferraguto also assumes doubled winds, brass and timpani for this concert. The diagram applies only the historical string counts.',
      },
      source: FOURTH_TABLE,
    },
  ],
  'beethoven-9': [
    {
      id: 'karntnertortheater-1824',
      title: { de: '7. Mai 1824 · Kärntnertortheater, Wien', en: '7 May 1824 · Kärntnertor Theatre, Vienna' },
      strings: { violin1: 12, violin2: 12, viola: 8, cello: 10, bass: 8 },
      note: {
        de: 'Thomas Forrest Kellys Schätzung für die Uraufführung, gestützt auf Beethovens Konversationshefte und die Zahl der kopierten Stimmen. Bläser wurden demnach ebenfalls verstärkt; die Grafik übernimmt nur die geschätzten Streicherzahlen.',
        en: 'Thomas Forrest Kelly’s estimate for the premiere, based on conversation books and the number of copies of the parts. He also describes doubled winds; the diagram applies only the estimated string counts.',
      },
      source: { label: 'Thomas Forrest Kelly · via Mark Ferraguto, p. 141 n. 44', url: FERRAGUTO + '#page=158' },
    },
  ],
};
