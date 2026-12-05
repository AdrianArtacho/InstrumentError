# Orchestral forces: sources and editorial rules

[Open InstrumentError’s orchestral forces explorer](https://adrianartacho.github.io/InstrumentError/orchestra.html). The edition named for each work is the basis for its instrumentation. The year used for sorting is the composition year, or the end of the composition period when that spans several years. A later revision can be the source for the scoring; the note identifies it.

| Resource | What it can establish | Limits for this catalog |
| --- | --- | --- |
| [IMSLP](https://imslp.org/), library archives and original scores | The parts, editions and sometimes the instrumentation page; direct links to public domain scans where available. | Work summaries are convenient indexes. Check the edition and the actual staves for doublings and later additions. A string staff alone does not establish a player count. |
| [Ressources IRCAM](https://ressources.ircam.fr/en), [Boosey & Hawkes](https://www.boosey.com/composer/) and individual composer or publisher catalogs | Detailed instrumentation, editions, composition dates, auxiliary instruments and, for some works, explicit counts. On some work pages they also provide a score or recording. | Some scores require sign-in or hire. A formation on a publisher page should be attached to its named edition. |
| [Daniels’ Orchestral Music Online](https://daniels-orchestral.com/other-resources/this-online-tool/) | A large specialized index with explicit doubling syntax and links to publishers and other resources. | Subscription access; use it for reference rather than ingesting it as an open database. A catalog of work instrumentation does not reconstruct past performances. |
| [OpenScore Orchestra / Hauptstimme](https://zenodo.org/records/15425749/latest) | Downloadable CC0 MusicXML scores for a collection of orchestral movements. A useful starting point for extracting scored parts. | Work-level entries need the relevant movements and edition. Check the extracted parts against the score for doublings, changes between movements, and divisi. The transcriptions do not tell us how many musicians took a given part at a concert. |
| [Mark Ferraguto, *Beethoven’s Fourth Symphony*, Table 3.2](https://ecommons.cornell.edu/server/api/core/bitstreams/6341bc80-5879-4a26-9499-b469b2d1db48/content#page=148) and similar performance scholarship | Archival evidence and reconstructions of the size and makeup of one performance or ensemble; ranges can communicate uncertainty. | Different venues and dates can have different forces. Historical string counts supplement the score and must retain the event, source, and degree of certainty. |

## Add a work

- Add a record to [orchestra-data.js](../src/orchestra-data.js) or [orchestra-extensions.js](../src/orchestra-extensions.js). Identify the score or edition and link both the score (or score access page) and the sources for the dates and forces.
- Enter numbers for scored parts or documented allocations. Record alternate or doubling instruments beside the player concerned, rather than adding an extra part for each change of instrument. Leave unspecified numbers blank.
- Use `scoring.stringCounts` for explicitly prescribed string numbers and `stringCountKind: 'minimum'` where the published number is a minimum. An optional or divided string part does not determine the number of people.
- Store historical strings separately in [orchestra-history.js](../src/orchestra-history.js). Attach the event, the kind of evidence, and a source link. Use a range when the source reports one. The diagram keeps winds, brass, percussion and other parts at the score values in this view.
- The stage drawing groups the forces for reading; it does not reconstruct the seating plan. Moving between work and performance views should never imply that the layout or the number of string desks was fixed.

Direct links use `?work=beethoven-4`, `&sort=composer`, or `&performance=university-hall-1807` where applicable. These are selection parameters; the sources remain linked on the detail page.
