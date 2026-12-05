const searchable = text => String(text).normalize('NFD').replace(/\p{M}/gu, '')
  .toLowerCase().replaceAll('ß', 'ss').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export const orchestraSort = sort => sort === 'composer' ? 'composer' : 'year';

export function listOrchestraWorks(works, { sort, language = 'de', search = '' } = {}) {
  const tokens = searchable(search).split(' ').filter(Boolean);
  const collator = new Intl.Collator(language, { sensitivity: 'base', numeric: true });
  const byComposer = (a, b) => collator.compare(a.composerSort, b.composerSort)
    || collator.compare(a.composer, b.composer);
  const byYear = (a, b) => a.year - b.year;
  return works.filter(work => {
    const searchText = searchable([work.composer, work.title.de, work.title.en, work.year, work.period].join(' '));
    return tokens.every(token => searchText.includes(token));
  }).sort((a, b) => (
    orchestraSort(sort) === 'composer' ? byComposer(a, b) || byYear(a, b) : byYear(a, b) || byComposer(a, b)
  ) || collator.compare(a.title[language], b.title[language]) || a.id.localeCompare(b.id));
}
