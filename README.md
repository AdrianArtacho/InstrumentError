# [InstrumentError](https://adrianartacho.github.io/InstrumentError/)

A browser quiz for learning instrument ranges and spotting errors in conventional instrumental notation. Read a musical example, choose **correct** or **incorrect**, then **Resolve** to see the explanation and one possible correction.

**[Open the quiz →](https://adrianartacho.github.io/InstrumentError/)**

**[Explore the sound labs →](https://adrianartacho.github.io/InstrumentError/sound-labs.html)**

- 23 instrument models: strings, orchestral woodwinds, brass, and four mallet-percussion models.
- Five independently selectable rules: written range, transposition, a chord for one ordinary wind player, an attack accent on a tied continuation, and conflicting ordinary arco/pizzicato instructions.
- Use **Written / Sounding** above the staff to switch between the instrument’s written notation and the concert-pitch view. Transposition exercises keep the written view until Resolve to avoid revealing the answer.
- In transposition exercises, compare the written note with the proposed concert pitch. **Play pitch** sounds the pitch shown; after resolving an error, the correction shows and plays the matching concert pitch. Includes non-transposing instruments.
- Properly engraved clefs, notes, accidentals, ties, articulations and dynamics. Transposing instruments use **written pitch**.
- Compact training view: the score, answer buttons and short resolution stay on one screen. Instrument selection and full explanations open in dialogs.
- Range questions sit at the fringes: correct anchors are 0–2 semitones inside a boundary, incorrect anchors 1–2 semitones outside. Supporting notes and corrections stay near the same edge.
- Family and individual-instrument selection, German/English interface, keyboard controls and fullscreen for classroom use.
- 10 points per right answer in Spot errors, accuracy, streaks and recent practice history. Current questions and round progress survive a reload in the same browser. New Spot errors sessions preserve lifetime totals.
- No account or backend. Answers stay in local browser storage. JSON export is available from **Progress**.

The exercise concerns **ordinary playing and conventional notation**, with at most one defined issue in each incorrect question. Model qualifications and explanations distinguish range boundaries from absolute physical impossibility. For example, the tied-accent rule uses the conventional reading of an accent as a new attack; it does not claim that a held note cannot be emphasized. Extended techniques are excluded. Percussion currently means glockenspiel, xylophone, vibraphone and marimba; unpitched percussion is an expansion point.

## Use locally

Serve the repository as static files; no installation or production build is required:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. ES modules need an HTTP server rather than opening `index.html` directly. GitHub Pages serves the repository root. Paths are relative, including the locally bundled notation library and fonts.

Keyboard: **K** = correct, **F** = incorrect, **Enter** = resolve / next. Answers remain changeable until Resolve. Enter then advances to the next example without scrolling. Settings are available through the gear button. There is no timer.

Browser storage is device/browser specific; clearing site data removes saved progress. Private browsing or storage restrictions may prevent saving; the quiz displays a notice and remains usable for the current visit. Recent detail is bounded to 250 questions in the active session and 20 archived session summaries, while lifetime counters are retained. Export is a local backup/report, not an account sync or import feature.

## Practice rounds

Open **Übungen / Exercises** from any drill to switch between Spot errors, range practice, transposition practice and harmonics. Instrument filters travel with you, and each drill keeps its own round progress.

Use **Vollbild / Fullscreen** in the header of any drill to enter or leave fullscreen. You can still open the exercise menu in fullscreen. If navigation exits fullscreen, click the button again on the next page.

The round counter shows how many questions you’ve mastered. A correct answer takes that question out of the round. Missed questions stay in the set and come back in random order, with other questions in between when possible. Once every question is right, **New round** refills the set and starts the counter again. Progress stays in this browser when you reload or return later.

The drills track rounds independently. The selected instruments, written versus sounding range, and each direction of note entry all have their own progress. **Spot errors** draws ten examples across the selected error types for each set. A boundary round has one question per instrument; a range judgment round has one correct and one incorrect diagram per instrument. Interval practice has one question per instrument, and note entry has three per instrument in each direction.

## Explore orchestral forces

Open **Übungen → Erkunden → Orchesterbesetzungen** or share the [orchestral forces explorer](https://adrianartacho.github.io/InstrumentError/orchestra.html). The works are sorted by composition year by default; switch to composer or search by title, composer, or year. Select a work to see its orchestration, instrument doublings and the source or score link.

The stage diagram groups instruments schematically. It shows string-player numbers only when the score, composer, publisher, or a separately labelled historical record supplies them. A work such as [Beethoven’s Fourth](https://adrianartacho.github.io/InstrumentError/orchestra.html?work=beethoven-4) lets you compare the same score with reconstructed string forces for different performances. For a sharable view, select the work and performance and copy the page URL.

See the [source survey and data guide](docs/orchestra-sources.md) for what the different resources can establish and how to add entries.

## Explore sound production

Open **Übungen → Klanglabore** from a drill, or share a link to a specific experiment:

- [Saitenlabor](https://adrianartacho.github.io/InstrumentError/sound-labs.html?lab=strings): change the vibrating length and the touch position; click the string or use the play buttons to compare a pluck with and without the light touch. Adapted from the [Flageoletts auf Saiten teaching unit](https://github.com/AdrianArtacho/a09/tree/main/sandbox/flageoletts-saiten).
- [Ventillabor](https://adrianartacho.github.io/InstrumentError/sound-labs.html?lab=winds): compare B♭ trumpet, F horn, tenor trombone and F tuba. Switch valves or move the slide, then use the arrows to step through and play partials, `1`–`9` to play them directly, or `0` for partial 10. Add `&brass=horn`, `&brass=trombone` or `&brass=tuba` to open a particular model. Adapted from the [Blasinstrumente und Mikrotöne teaching unit](https://github.com/AdrianArtacho/a09/tree/main/sandbox/blasinstrumente-mikrotoene).
- [Schlaglabor: Membrane](https://adrianartacho.github.io/InstrumentError/sound-labs.html?lab=percussion): change tension, diameter and mass per area, or choose a microtonal tension preset. Move the strike and change damping to compare modes and decay.
- [Schlaglabor: Bar](https://adrianartacho.github.io/InstrumentError/sound-labs.html?lab=percussion&experiment=bar) and [Beats](https://adrianartacho.github.io/InstrumentError/sound-labs.html?lab=percussion&experiment=beats): listen to bending modes as bar geometry changes, or hear two frequencies together and compare their interval in cents with the beat rate in hertz. All three percussion experiments are adapted from the [Schlaginstrumente teaching unit](https://github.com/AdrianArtacho/a09/tree/main/sandbox/schlaginstrumente-mikrotoene).

The string and brass labs link to [PolySpectra](https://muk-labs.github.io/PolySpectra/) beside the pitch readout. The string link opens one harmonic series per open string at concert A = 440 Hz, with the current string selected. The brass link opens the series for the current valve or slide setting, with the current partial selected.

The diagrams and sounds illustrate simplified models. The audio is synthesized locally, starts on a click or other explicit play action, and stops when you leave the lab.

## Enter the transposed note

Open Settings → **Transposition practice** or follow the link on a transposition question. Choose [written → sounding](https://adrianartacho.github.io/InstrumentError/note-entry.html?direction=written-to-sounding) or [sounding → written](https://adrianartacho.github.io/InstrumentError/note-entry.html?direction=sounding-to-written). The given pitch stays on the left, and the answer staff starts empty. Click or tap a line or space, or focus the staff and use ↑/↓ to move the note and ←/→ to choose ♭, ♮ or ♯. Press Enter to check. The feedback distinguishes an enharmonic spelling from a different pitch or octave.

For a shareable drill, add `instruments` with the usual comma-separated instrument or family IDs. Links from Settings carry your selected instruments.

## Choose the transposition interval

In [Choose the interval](https://adrianartacho.github.io/InstrumentError/interval-practice.html), read the instrument on the left and choose how it sounds relative to the written note. Use ↑/↓ or click an answer; Enter checks it and moves to the next question. For Horn in F, the choices contrast a perfect fifth down with related directions and registers, including a perfect fourth up. Feedback gives a concrete written-to-sounding note pair.

Mixed practice favors transposing instruments. The same instrument and family filters are available, for example [woodwinds](https://adrianartacho.github.io/InstrumentError/interval-practice.html?instruments=woodwinds) or [Horn in F and B♭ clarinet](https://adrianartacho.github.io/InstrumentError/interval-practice.html?instruments=horn-f,clarinet-bb).

## Practise the whole range

Open **Settings → Range practice** or follow **Practise ranges** on a range question. In [Judge the range](https://adrianartacho.github.io/InstrumentError/range-practice.html?mode=judge), decide whether the shaded span shows both limits of the named instrument model (**K** = correct, **F** = incorrect). In [Set the boundaries](https://adrianartacho.github.io/InstrumentError/range-practice.html?mode=set), use the staff to place the low and high notes. Click, tap or drag, or select a boundary with **1** or **2**, move it with **↑ / ↓** and choose its accidental with **← / →**. Press **Enter** to check and again to continue.

After checking a boundary entry, your range stays on the left and the reference range appears in green beside it on the same staff.

**Written** is the default. **Sounding** uses concert pitches while keeping the instrument's usual clef. For example, the model's B♭ trumpet range is written F♯3–C6 and sounds E3–B♭5, both shown in treble clef. The limits are teaching references for each named model.

For a shareable link, use `mode=judge` or `mode=set`, `pitch=written` or `pitch=sounding`, and the usual `instruments` filter. For example, [set the sounding ranges of the woodwinds](https://adrianartacho.github.io/InstrumentError/range-practice.html?mode=set&pitch=sounding&instruments=woodwinds).

## Practise artificial harmonics

Under **Flageoletts / Harmonics**, [judge the sounding pitch](https://adrianartacho.github.io/InstrumentError/harmonics.html?mode=judge) or [enter it yourself](https://adrianartacho.github.io/InstrumentError/harmonics.html?mode=set). Read the black notehead as the stopped note and the diamond as the lightly touched point on that same string. In note entry, use ↑/↓ to move the note and ←/→ to choose the accidental. The solution shows the sounding pitch and the partial number. Use the `instruments` filter to practise with specific bowed strings.

The drills follow the notation and acoustic model in Adrián Artacho’s [Flageoletts auf Saiten: Ort, Griff und Klang](https://github.com/AdrianArtacho/a09/tree/main/sandbox/flageoletts-saiten). Pitches are shown approximately in standard notation; the exercises do not prescribe exact finger positions or guarantee the response of a particular instrument.

## Share a practice selection

Open Settings, choose instruments and error types, and copy the exercise link shown there. The link reflects the current selection in the dialog, even before you apply it.

- `instruments`: comma-separated instrument IDs or family IDs (`strings`, `woodwinds`, `brass`, `percussion`). Mix families and individual IDs as needed.
- `errors`: comma-separated rule IDs: `written-range`, `wind-chord`, `tied-accent`, `technique-conflict`, `transposition`.
- `fullscreen=1`: highlights the fullscreen option with a Start fullscreen label. Browsers require a click to enter native fullscreen.

Omitting either filter includes all items in that category. The app uses only instruments that support at least one selected error type. Invalid selections fall back to regular settings. Filtered links save progress separately from ordinary practice.

[Example: violin and viola range practice with fullscreen offered](https://adrianartacho.github.io/InstrumentError/?instruments=violin,viola&errors=written-range&fullscreen=1)

[Try transposition practice](https://adrianartacho.github.io/InstrumentError/?errors=transposition) or [mix B♭ clarinet, F horn, piccolo and flute](https://adrianartacho.github.io/InstrumentError/?errors=transposition&instruments=clarinet-bb,horn-f,piccolo,flute).

## Development

```sh
npm test
```

For browser checks, append `?preview=1` to the app URL. This uses a separate practice-storage namespace, preserving the normal student session.

The test command uses Node's built-in runner and has no package dependencies. Tests check supported instrument/rule combinations, independent error detection, clean corrections, balanced non-repeating generation, matched near-boundary examples for all 23 models, transpositions, storage recovery, reloads, scoring exactly once and lifetime counters.

- [Instrument models, sources and extension guide](docs/rules.md)
- [Notation renderer and dependency provenance](docs/notation.md)
- [Latest verification and desktop/phone previews](artifacts/verification-2026-11-18.md)
- `src/instruments.js`: named instrument models and written pitch ranges.
- `src/engine.js`: rule registry, generators, independent detectors and explanations.
- `src/notation.js`: responsive SVG engraving with locally vendored VexFlow.
- `src/harmonics.js`: artificial harmonic exercises for bowed strings.
- `src/session.js`: versioned, validated local persistence and scoring.
- `src/mastery-deck.js` / `src/mastery-cards.js`: local mastery progress and finite practice sets.
- `src/app.js` / `src/i18n.js`: interface and translations.

Add new errors as explicit rule generators **and** independent detectors, with a clean correction and tests. This keeps the engine extendable without turning ambiguous or merely difficult writing into a false error.

Concept and development: **Adrián Artacho**. Instrument references: VSL Academy and the linked primary documentation in the rules guide. Music engraving: [VexFlow](https://github.com/vexflow/vexflow), with licenses and font credits in [vendor/](vendor/).

## [ToDo](https://trello.com/c/qWvA7xPH/128-instrumenterror)
