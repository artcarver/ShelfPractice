# ShelfPractice

A collection of self-contained, browser-based shelf practice exams. No server or build step required — everything runs as static files (works locally and on GitHub Pages).

## Structure

```
index.html          Landing page; builds its list from exams/manifest.js
exam.html           The exam page — one shell shared by every exam,
                    selected with ?exam=<slug>
walkthrough.html    What the exam screen is, shown with a working item in it
assets/
  theme.css         Design tokens shared by every page, and the site font
  fonts/            Inter, the one typeface every page is set in, and its licence
  exam.css          Exam page styles
  exam.js           Shared engine (navigation, grading, tutor and timed mode,
                    highlighting, cross-outs, lab tables, saved progress)
  labvalues.css     Styles for the Lab Values reference panel
  labvalues.js      Lab Values data + panel (searchable, tabbed)
  transfer.js       Saved progress, shared by both pages: reading it the same
                    way on each, and export and import
  transfer.css      The import dialog, which both pages can open
  count.js          Anonymous visit counts (GoatCounter); off until it has
                    the site's code
exams/
  manifest.js       The catalog: one entry per exam
  <subject>-form<N>/
    data.js         Questions, answer key, explanations — content only
    images/         Exhibit images, present only where the form has them
  CONVERTING.md     How a form becomes a data.js, and the standard to hold to
  INTAKE.md         The transcription format to ask a reading pass for
  CASES.md          What the damage in past captures turned out to be
tools/
  verify-exam.mjs   Checks one exam before it is committed
  scan-ocr.mjs      Looks for capture damage in the transcribed text
  shotpack/         Capture and stitch screenshots of a form (see its README)
```

One folder per exam, named for the subject and the form. What is on the shelf
now, which `manifest.js` is the authority on:

| Subject | Forms | With exhibits |
| --- | --- | --- |
| Family Medicine | 1–5 | all 5 |
| Medicine | 3–10 | all 8 |
| Neurology | 3–9 | all 7 |
| Obstetrics & Gynecology | 4–10 | all 7 |
| Pediatrics | 3–9 | all 7 |
| Psychiatry | 3–8 | 1 of 6 (Form 5, the Figure 1 / Figure 2 exhibit on item 48) |
| Surgery | 3–9 | all 7 |

Forty-seven forms, 2,350 items.

## Design

`assets/theme.css` holds the tokens every page loads first: colour, four corner
radii, seven type sizes, and the few primitives that appear on every screen
(the navy top bar and its brand, buttons, the keyboard caps, and a `hidden`
attribute that always hides). The landing page and the exam page then describe
only what is particular to them.
The scales are short on purpose — when something new needs a value it takes the
nearest step rather than adding one, which is what keeps the screens looking
like one product.

The brand mark is drawn inline in both pages rather than set as an emoji. It
appears at 18px beside the wordmark and at 16px in a browser tab, and at those
sizes a line drawing silts up while an emoji renders in whatever colour and
weight the platform chooses. So the mark is a solid tile — three graduated bars
for a shelf of forms — with the bars knocked out of it in the bar colour: the
weight sits in the tile and the detail comes from the gaps. The tile is what
keeps the bars from reading as a chart. The tab icon is the same shape with the
colours swapped, white bars on a navy tile, so it holds up on a light or a dark
tab strip.

A few conventions ride along with the tokens: panels and grouped lists use the
medium radius and a hairline `--divider` between rows, overlays use the large
one; buttons and headings are sentence case; and colour carries a fixed
meaning — green for correct, red for incorrect, grey for unanswered, violet
for marked. Unanswered is never shown in red, since it is not the same signal
as a missed answer. Tutor mode adds one state, answered but not yet checked,
and gives it the chrome's navy rather than a result colour.

**Rendering and exam content are fully separate.** Everything under `assets/`
plus `exam.html` is shared machinery and never changes when you add an exam.
Everything under `exams/` is content. `exam.html` merges an exam's catalog entry
from `manifest.js` with its `data.js` into `window.EXAM`, then hands that to the
engine — so the engine has no knowledge of any particular exam.

### Tutor mode

A block is worked in one of two modes, chosen on the start screen. **Exam
mode** is the form as it is sat: nothing is revealed until you end the block.
**Tutor mode** is the question-bank habit — pick a choice, press **Check
answer** (or <kbd>Enter</kbd>), and that item locks and opens exactly as a
graded item does, with the banner, the key and the explanation. The block
still ends with End block and the same results screen. The start screen
offers the mode you last chose in this browser, kept under its own key like
the text size.

The mode is fixed for the attempt. Switching halfway would leave an exam-mode
score with revealed items in it, so the choice is offered only on a fresh
start, and Start over returns to it rather than going straight back in. Restart,
inside the exam, carries on in the mode it was in. Saved progress from before
tutor mode existed has no mode recorded and opens as an exam-mode block, which
is what it was.

Checking is its own step rather than a click on a choice, so a choice can still
be changed and crossed out until the moment it is checked, and it needs a
choice to check: an item never answered stays blank until the block ends.
Ending the block grades an answer that was picked but never checked as it
stands, the same as exam mode does, and the confirmation says how many there
are.

**Sets are checked together.** The explanation of the first item in a set
argues through every shared choice, and on most of the sets on the shelf it
names the second item's answer outright: Neurology Form 4's item 4 describes
the lesion item 5 asks for, and Surgery Form 4's item 25 does the same for
item 26. So the button on either item of a set waits until both are answered,
says why, and reveals both at once. A set is the run of neighbouring items that
print the same notice, which `verify-exam.mjs` holds every form to.

An item's clock stops when it is checked, and does not start again when you
come back to it: its time is the time it took to answer. **The block clock
stops too.** Once an item is checked, what is on screen is its answer and
explanation, which is study rather than work on the block, so the block clock
(or a timed block's countdown) stops the moment you check, stays stopped on any
checked item you go back to, and starts again on the first item you move to
that you have not checked. Nothing announces it, as in the question banks: the
subbar's clock simply stands still. The block's time is then the time spent answering, and reading
never costs time on a timed block. A choice picked but not checked is still
being worked, so the clock runs on it. In tutor mode the pace on the pause card
and the results screen is made from the item times, "per item to answer",
which agree with the block clock now but not for a tutor block saved before it
stopped for reading. For the same reason the results table always keeps its
Time column for a tutor block: the test that hides it, item times accounting
for under a fifth of the block, exists for blocks saved before per-item
timing, and an older tutor block read carefully would fail it.

The running score ("9 of 12 correct so far") is on the Review grid, a click
away, rather than in the subbar beside every question, which holds only the
clock while a block is open, in either mode: the Item box already says where
you are. The grid shows checked items in their result colours
with the answered-but-unchecked ones in navy beside them. A tutor-mode score is named as one wherever it appears — the
results line, the downloaded report, the exam list, the import dialog — since
it was earned with each answer shown as it went in and is not the same figure
as a cold one.

### Explanations

A graded item opens its explanation in one panel, headed "Explanation" inside
the box. Where the form prints an Educational Objective, it comes first as a
white card. "Educational objective" runs into its first sentence, which is set
bold as the headline, and the rest of the objective follows at body weight.
The engine draws the card from the line as the form prints it, so `data.js`
keeps the objective plain.

The forms laid out for reading go further. A form prints its discussion as one
long paragraph; here it is broken where its subject turns, with the answer and
a few key terms in bold. Each incorrect answer gets a paragraph of its own, led
by its choice name in bold. No word changes: a form's text fixes are committed
first, and the layout commit is checked to leave its text identical.
`exams/CONVERTING.md` has the rules under "Laying it out for reading". So far
that covers Obstetrics and Gynecology Forms 4 to 10, Pediatrics Forms 3
and 4, Family Medicine Form 2, and Neurology Form 3.

Where an explanation carries text the site wrote because the capture lost it,
a quiet line at the foot of the panel says so. The wording lives in
`assets/exam.js`, so every form says it the same way.

### Timed mode

Beside the mode, the start screen offers the clock: **Untimed**, which counts
up with no limit, or **Timed**, which counts down from the real form's limit
and ends the block itself at zero. The limit is 90 seconds an item, the pace
the self-assessments and the shelf are both written to, so a 50-item form gets
1 h 15 min; it is worked out from the item count rather than typed in, so a
form of another length keeps the pace rather than the total. The toolbar clock
reads *Remaining* and turns amber in the last five minutes. Pause still stops
it, and so does leaving the page, the same as an untimed block.

At zero the clock stops at the limit and a **Time is up** card asks what to
do, with the question hidden behind it (the clock is stopped, so reading on
would be free time). **End and see my score** grades the block as it stands,
exactly as End block would grade it, and the results screen says that time ran
out and that blanks count as unanswered. **Keep going, untimed** carries on
with no limit, the same as turning the timer off at that moment, and saves the
score as it stood (`scoreAtTimeUp`, carried by export and import), so the
results give both: the score at the limit in the note above them ("When it ran
out you had 28 of 50 correct (56%), with 9 unanswered"), and the final one.
The downloaded report and the scored start screen ("56% when time ran out")
carry it too. Focus goes to the card's heading, not a button, so an Enter
already on its way cannot choose for you. A reload with the card up comes
back to it. The time on the block is held at the limit, since the tick that
notices can land a second past it. Like the mode, the clock is chosen for the
attempt, offered again by Start over, remembered per browser under its own key,
and named wherever a score is (" · timed" on the exam list, "Time ran out" on
the results line). Records saved before timed mode existed are untimed.

**The timer can be turned off partway.** A countdown can make a block more
stressful than useful, so a timed block can drop it for the rest of the
attempt: **Turn off timer** sits beside the clock in the subbar, on the pause
card, and on the start screen of a timed block under way (the subbar has no
room for it on a phone, where the pause card offers it). It asks first, then
the clock counts up from the time already spent, with no limit, and the block
is untimed from then on. It goes one way only. A timer that could come back
on would let a block stop its limit for a while and still be called timed, so
a timed attempt after that is a Start over. The block keeps when the timer
went off (`timerOffAt`, carried by export and import), and the results line,
the downloaded report and the scored start screen say so ("Timer off at
00:41:12"); the exam list names it as the untimed block it became. Keeping
going from the Time is up card is the same switch made at the limit, and reads
"Untimed after time ran out" instead.

### The start screen

The start screen is a page of the site rather than a card on a wall of navy:
the exam list's top bar, with **All exams** in it, over the exam in a white
panel and a side column that drops under it on a phone. The heading is the
subject, since that is what tells one exam from another, with the form in the
chip above it. It has three states.

- **Fresh:** what the block is in three figures (the item count, the shelf
  pace and that it saves itself), then the mode and the clock, then
  **Begin**, whose label says whether it is about to start a timed block.
- **Under way:** how many are answered, on a bar, then four figures: the item
  **Resume** goes to, how many are marked, the time gone (or left, in a timed
  block) and the pace per item. The line under them sets that pace against the
  1:30 shelf pace and says what the rest would take at it; a tutor block adds
  how many of its checked answers were right. **Go to marked items** goes
  straight to the first one you flagged.
- **Scored:** the score, a bar of correct, incorrect and unanswered with their
  counts beside it, and **Review missed items**, which opens the first one with
  Next incorrect ready to step through the rest. **Download results** sits at
  the foot, since Start over is the next thing that would throw the score away.

The side column lists every form of the subject, newest first, with how each
stands, so the next form is one click away rather than back on the list. A
scored block adds **Next up**: the newest form of the subject not yet started,
or failing that the newest one left half done. Under it are the controls, open
on a first visit and folded after; a touch screen gets its own table, since it
has no keys and no right button.

The loading screen is the same page with the same header, drawn from the
manifest before any question has arrived, so the name and form are on screen
from the first frame. A link that names no exam gets a card that says so, names
the closest forms (the same subject's nearest form numbers, or failing that the
fewest letters away), and offers the whole list; one whose questions would not
load offers **Try again**.

### Typeface

Every page is set in Inter, shipped with the site in `assets/fonts/` rather
than taken from the system or fetched from anyone else. The system stack it
replaced drew Segoe UI on Windows and Arial nearly everywhere else, which moved
line lengths and the width of the choices from one machine to the next. The
file is Inter 4.1's variable font, every weight in one file, cut to the
characters the exams use: Latin with accents, Greek, superscripts and
subscripts (Ca²⁺, CO₂), arrows and ≤ ≥ ≈ −. To recut it after a form brings a
new character, subset `InterVariable.ttf` from the release with fontTools'
`pyftsubset` to the same ranges plus the new one (`--flavor=woff2`, keeping the
`tnum` feature the figures use). The OFL licence travels beside it.

### Carrying progress between browsers

Everything an exam knows about you lives in this browser's `localStorage` and
nowhere else. That is the point, and it is also the catch: a block worked on a
laptop is invisible on a phone, and clearing a browser takes the lot.
`assets/transfer.js` is the way across, and both pages load it.

The foot of the exam list has **Export progress**, which appears only when
there is progress, and **Import progress**, which is always there. An exam's
results screen still downloads the readable report it always did, and now
appends the same data block to it, so one file is both the record of the
attempt and the thing that puts the attempt back somewhere else. An exam's
start screen can import too, since writing over saved progress is a thing to
do on the way in rather than mid-block. Both files are named
`shelfpractice-…-<date>.txt` so they sit together in a downloads folder.

The block is delimited plain JSON under a line saying what it is, so the file
survives being read by a person. Finding it by slicing between the markers is
the obvious approach and is wrong: the report prints your notes, the payload
carries them too, and a note containing the marker text moved the slice into
the middle of the JSON. So the markers are a signpost for a person, and the
parser looks for a line that is itself a payload, taken from the end so a file
appended to twice restores the newer one. A bare `.json` export works, and so
does a file whose long line was wrapped in transit.

Import opens a dialog rather than a run of native confirm boxes, because a
confirm can only ask yes or no to a whole file and the useful question is which
exams to take. Every exam in the file gets a row saying what it holds and what
taking it would do. A row that would replace work already in this browser says
so in red and starts unticked; a row for an exam this browser has nothing for
starts ticked. Exams the file names that this site does not have, and records
too damaged to read, are listed as not offered. A file that is not an export at
all is told what a real one looks like and where to get one, rather than being
a dead end.

A record whose state is missing, the wrong type, or carries no answers, notes,
marks or time is refused rather than written. An export cannot produce one, so
it is damage, and writing it would have destroyed whatever was there and then
reported success.

Two tabs of one exam share one saved record and the last to write wins. Nothing
here can merge them, so the exam page listens for the `storage` event — which
fires only in the tabs that did *not* do the writing — and the tab that is now
out of date says so along the foot of the window, with a Reload beside it. The
exam list rebuilds itself on the same event.

Two details are not simply a copy of the record. A clock that is still running
is stored as banked time plus the timestamp it has been running since, so the
export banks the running time and closes the clock; carried to another browser
on another day, that timestamp would otherwise turn the gap between the two
into hours on the block. The same goes for the per-item clock. And the
`sessionStorage` flag that lets a reload skip the start screen is not carried
at all: it belongs to the tab it was set in, so an imported exam opens on its
start screen, which is where someone who has just restored it wants to be.

### The walkthrough

`walkthrough.html` exists because the landing page was being read as a list of
screenshots. It is a tour of the exam screen that builds the screen out of
`assets/exam.css` rather than picturing it: the top bar, the subbar, the stem,
the choice rows, the graded tags and the explanation panel are the real rules,
so the tour cannot drift out of date with the thing it explains. The page leads
with the frame rather than with an argument for it, since the thing that
settles the question is clicking a choice and watching it respond. One sample
item in that frame is live. It selects, crosses out, highlights, and grades
itself when you press the button directly under it, driven by a short script in
the page rather than by `assets/exam.js`, since the engine wants a manifest
entry and a `data.js` that a tour has no business inventing.

The toolbar works too, which matters on a page arguing that the screen
responds: five drawn buttons that did nothing were the weakest thing on it.
**Lab Values** is not a mock-up — `assets/labvalues.js` exposes
`renderLabValues(root)`, the same call the exam page makes, so the tour mounts
the real panel with the real ranges and the real search. **Notes** opens the
same floating window and drags. **Text size** sets `data-text-size` on the root
element, which is the engine's own mechanism, and since nothing outside the
frame reads `--content-scale` only the frame changes. **Review** opens a grid
that reads the demo's own state and carries End block, which is where the exam
keeps grading. **Pause** stops the clock and puts the card over the frame.
Because all five work, nothing below the frame needs to describe them, and the
page is one screen: a line, the item, the button that grades it, and the way
into a real exam. It had grown to three numbered sections, a mocked-up score
sheet and a card of features, which put the button that opens an exam two
thousand pixels below the moment that earns it. The mock-up was the worst of
it — a picture of a screen, on the page whose whole argument is that these are
not pictures of screens. What the frame genuinely cannot show is now one
sentence in its caption and one in the closing line. The item and its
explanation were written for the page, and it says so under the frame, so the
tour gives away nothing that is on a form.

The landing page links it from its foot (**How it works**), and that is the
one way in. It used to be offered twice more, as a navy "New here?" card above
the list and as "New to the site? Try a sample question" beside an exam's
**Begin**; both came out, leaving the notice below as the one thing between
the heading and the exams, and Begin alone on its row. All three pages carry a `noindex` meta
tag, since the site is passed between people who already know what it is.

Above the list, the landing page carries a notice of what is new, the one
navy card on a page of white panels: a yellow **New** ribbon across its
corner, a scatter of confetti, and a tile for each mode with its icon in a
yellow ring and a one-line description beside it. It says *Now with tutor and
timed mode!* and goes for good once its close button is pressed, remembered
per browser under `shelf_news_dismissed_modes`.
The key names this notice, so a later one takes a key of its own and shows to
everyone again.

A **Pause** button in the toolbar (or the <kbd>Esc</kbd> key) stops the clock and
hides the question behind an overlay until you resume. The elapsed time is banked
rather than derived from a start timestamp, so paused time is excluded, the pause
survives a reload, and the clock stops for good once the block is graded.

The card covers the bar, so it restates where you are — the exam and the
form — and how the block stands: a bar, then how many are answered, the time
(what is left, in a timed block) and what that works out to an item. It is a glance, not a report; the figures
worth studying belong to the results screen. Leaving from here is a link rather
than a hunt for the back button, since everything is already saved.

A **Notes** button in the toolbar (or the <kbd>N</kbd> key) opens a small notes
window for the item you are on — somewhere to write out your reasoning while you
work the question. It floats over the question rather than sitting in the
column, so it never reflows what you are reading: drag it anywhere by its title
bar, resize it from the corner, and it stays where you put it as you move
between items and across reloads. On a phone it docks to the bottom of the
screen instead, since there is nowhere useful to drag to.

Notes are per item and are saved with the rest of your progress, so they survive
a reload and are still there during review; the toolbar button carries a dot
when the current item has one, the item grid marks noted items with a corner
fold, and **Download My Results** appends your notes to the file. Keystrokes
typed into the notepad never reach the exam — <kbd>A</kbd>–<kbd>E</kbd>,
<kbd>M</kbd> and <kbd>Esc</kbd> all stay ordinary text while you are writing.
The window stands down for the two screens it cannot belong to: the pause
overlay and the results screen.

The top bar names the exam you are in: the subject, and beside it the form as a
small tag — "Medicine · FORM 6". Past a dozen forms in a subject the title alone
stops telling you where you are, and the form is the half you cannot infer from
the questions in front of you, so it is the half that survives when the bar
runs out of room: below a laptop width the subject drops out and the tag stays.
The bar has room for one short line, so the title sheds its "Practice Exam"
suffix there; the start screen, the browser tab and the results screen all
still say it in full.

A **Text size** button in the toolbar sets how large the question text is
drawn — four steps from Small to Larger, or <kbd>−</kbd> and <kbd>+</kbd> to
step through them. It applies to what you read and not to the chrome: the stem
and its lab tables, the answer choices, the explanation, your notes and the Lab
Values table all take the setting, while the bar, the counters and the buttons
keep their own sizes, so the top bar cannot come apart at the largest step. The
size is a reading preference rather than progress through a block, so it is
saved on its own, outside any exam's state: it holds for every exam in the
browser and survives Start Over.

Some items come in **matched sets**: two questions that share one list of
choices and one instruction, the way the paper form prints them. Those items
carry a `setNote` and a `lead` — the notice sits in a box above the item and
the shared instruction directly above the choices it governs, which is where
the form puts it. A set can instead share a patient, one vignette printed above
two items that each keep their own choices; there is no instruction to draw
above those choices, so such a set carries only the notice, and the vignette is
repeated at the head of both stems, which is what each of the two screens
prints. Either way the notice names both items rather than saying "the next 2
items", since here you can arrive at either one from the grid.

Some items ask not for a phrase but for a set of values — a form prints those
choices as a small table, a heading over each column and a row to each choice.
`data.js` keeps such a choice as one string with `·` between its values, so the
letter, the key and the results file need no special case, and an item adds
`choiceHead` when the form heads those columns. The engine splits the string
back into cells and draws them as a table: the values in columns of equal
width, the headings in a head row above them. It only does so when every choice
yields the same number of cells, since a set that does not line up is prose
that happens to contain the separator. Two or three columns keep their shape on
a phone; four or more do not fit, so each value takes its own line named by the
heading that stood over it, or runs on with its separator where the form gives
no headings.

Previous and Next sit under the answer choices rather than at the far edges of
a wide window. After clicking a choice your hand is at the options column, and
the button that moves you on should be a short reach from there, not in the
opposite corner of the screen — so the bar spans the width but the row inside
it takes the column's measure, and Next lines up with the right edge of the
choices above it.

Lab Values, Notes and Text size each answer to their own toolbar button: the
button that opened a panel closes it again, and carries a lit background while
its panel is up. The item review overlay is the one exception — it covers the
bar, so it closes from its own **×** or <kbd>Esc</kbd>.

Keyboard shortcuts on the exam page: <kbd>←</kbd>/<kbd>→</kbd> change items,
<kbd>A</kbd>–<kbd>E</kbd> select an answer, <kbd>M</kbd> toggles "mark for
review", <kbd>N</kbd> opens or closes the notepad, <kbd>−</kbd>/<kbd>+</kbd>
step the text size, <kbd>Enter</kbd> begins or
resumes from the start screen and, in tutor mode, checks the answer, and
<kbd>Esc</kbd> closes the topmost layer (the text-size panel, then an enlarged
exhibit, then the review overlay) before pausing. Keystrokes aimed at a text field — like the Lab
Values search box — are left alone. Right-clicking an answer choice crosses
it out (same as the <b>ab</b> tab), and clicking an exhibit image enlarges
it. Once a block is graded the toolbar's Pause slot becomes
**Results**, which returns to the score screen from anywhere, and the item
review overlay gains "Back to Results" and "Go to first incorrect". A
**Next incorrect** button in the bottom bar steps through just the items
you missed (blanks included), wrapping at the end.

The results table gives each item a row: the number, the opening of its stem,
your answer against the key, the result, and how long you spent on it. Marking
is a violet flag on the row rather than a column of its own — the same signal
the item grid uses. It is shown and not offered as a control: the mark records
how the item felt while you were answering it, and marking it here, with the
key in front of you, would overwrite that with hindsight. A row with a note
carries the item grid's corner fold and expands in place to show what you
wrote.

Above the table, two kinds of filter. The state chips — All, Correct,
Incorrect, Unanswered — replace one another; **Marked** and **Has a note**
stack on top of whichever is showing, which is how you ask for the items you
missed that you had already marked. The table sorts by item, by result
(what needs attention first) or by time, and remembers the filter and the sort
you left it on. Its header stays put as the rows scroll under it, and its rows
are keyboard-operable.

Time is kept per item as well as per block, banked the same way, so it excludes
paused time and stops at the results screen. An item that ran well past the
block's own median is called out — the median rather than a fixed target, since
what counts as slow depends on how the block actually went. **Download My
Results** carries the per-item times and marks alongside your answers and notes.
Chrome that describes the current question — the item counter, Previous /
Next, the subbar and Lab Values — is hidden on the results screen, where
there is no question for it to refer to. Saved progress records which of
the two views was showing, so reloading mid-review returns to the item you
were reading rather than jumping to the score.

The start screen only appears when you arrive fresh. Reloading a tab you
are already working in goes straight back into the exam — the per-tab flag
lives in `sessionStorage`, so a reload keeps it while a new tab or a later
visit does not, and those still get the resume / start-over choice. A
reload, or Back and Forward, returns to the exam as it was left, paused
included. Following a link back to it in the same tab (the exam list's
Resume, after leaving from the pause card) is the decision to carry on, as the
start screen's Resume is, so a paused block resumes there instead of stopping
at the pause card to be resumed a second time. Start
Over is a quiet text link rather than a button beside Resume, and it asks
for confirmation, since it throws away every answer.

The landing page groups the forms by subject, and each subject is a panel you
open rather than a heading you scroll past — past a dozen or so forms the list
had become a scroll rather than a choice, so the page opens as one row per
subject. The list sorts itself rather than following the manifest: subjects
read alphabetically, and the forms inside a subject read by label with digits
counted as numbers, so Form 9 comes before Form 10 rather than after it.
The panel's head carries the subject, how many forms are inside, and, only when
there is something to say, how many of them you have started or scored. Which
panels are open is remembered per browser, so you come back to the list you
left; nothing is open on a first visit.

Inside a panel each form gets a row: the form label, its question count, and —
only once you have touched it — where it stands, either "3 of 50 answered" or
the score. The row's action reads Start, Resume or Review to match. An
untouched exam says nothing rather than repeating "Not started" down the whole
list. One you have opened but answered nothing in reads "Started". It is all
read from the same saved progress the engine writes, so no exam's `data.js` is
loaded to draw the page.

Above the subjects, **Pick up where you left off** holds the one form you
worked on last, if it is still under way: older forms left half done stay in
their subjects rather than piling up here, and if the last thing you did was
finish a form, the panel is not shown at all. It is an open panel of the same
make as a subject's, and its row is the same row, built by the same code; the
name adds its subject, and the line under it says when it was last worked
("Last worked on today") in place of the question count. It has no Reset, which
stays in the subjects: an **×** in its corner hides the panel instead, leaving
the progress alone and the form in its subject. Hiding is remembered against
when the form was last saved, so the next time any form is worked on, the
panel is back with that one. Coming back to the list with the browser's Back button redraws
it, so a page restored from the back-forward cache does not show the progress
from before the exam was opened.

A row you have touched also carries a quiet **Reset**, which erases that exam
entirely — answers, score, highlights and notes — and returns the row to Start.
It was called Clear, which left open what it cleared (on the resume panel it
read as clearing the row from the panel); Reset is the question banks' word for
it. Its question names the form in full ("Reset Neurology CMS Form 4?"), since
every subject has a Form 4.
It is the difference between Start Over inside an exam, which empties the
answers but leaves the exam started and still showing Resume, and wanting the
list to look as though you had never opened it. It asks before it does
anything, there is no undo, and an exam you have never opened has no button
since it has nothing to reset.

The exam page also loads `assets/labvalues.js` / `assets/labvalues.css`, which add a **Lab Values** button to the toolbar. It opens a searchable, tabbed reference panel (Serum / Cerebrospinal / Blood / Urine and BMI) that splits the screen beside the question. The lab-value data is shared across all exams — edit it once in `assets/labvalues.js`.

## Adding a new exam

Two steps: drop in a folder, add a line to the manifest.

1. **Create the folder** `exams/<slug>/` containing `data.js`, plus an
   `images/` folder if the exam has exhibits.

   ```js
   (() => {
   const QUESTIONS = [
     // {"n": 1, "image": null | "q04", "stem": "...",
     //  "options": [["A", "..."], ["B", "..."], ...]}
     //
     // An item whose stem contains a lab or vital-sign table splits in three:
     // "stem" ends with the lead-in ("Laboratory studies show:"), "labs" holds
     // the table, and "stemTail" is the prose that follows it.
     //
     // Two items that share one list of choices are a matched set. Both carry
     // "lead" (the shared instruction, drawn above the choices) and "setNote"
     // (the notice, drawn in a box above the item). Two items that share only a
     // patient carry "setNote" alone — there is no instruction above the
     // choices, since each item keeps its own — and repeat the vignette at the
     // head of both stems.
     //   "labs": [{"name": "Serum",                       // optional group heading
     //             "head": ["", "On admission", "Now"],   // optional header row
     //             "intro": "Serum studies show:",        // optional prose above
     //             "rows": [["Na+", "118 mEq/L"], ...]}]  // 2+ cells per row
     //
     // A group's "intro" is the paragraph the form prints above it, for a stem
     // that runs table, prose, table. It closes the table above and opens a new
     // one, so the stem keeps the order the form prints.
     //
     // Two leading spaces on a row's label nest it under the row above, the
     // way a form prints a differential under its leukocyte count:
     //   ["Leukocyte count", "19,200/mm³"], ["  Bands", "5%"]
     // The spaces are layout only; they never reach the page as text.
   ];
   const IMAGES = {
     // "q04": "images/q04.png"  — a path relative to this exam's folder, or an
     // inline "data:image/png;base64,..." URI. Keys are referenced by a
     // question's "image" field.
   };
   const ANSWER_KEY = {
     // "1": "C", "2": "A", ...
   };
   const EXPLANATIONS = {
     // "1": "<p class=\"exp-obj\">Educational Objective: …</p><p>…</p>"
     // Optional. Rendered as HTML below the choices once the block is graded.
     // The engine draws the objective paragraph as a card, its first
     // sentence as the headline with "Educational objective" run into it,
     // so keep the line as the form prints it.
   };
   const WRITTEN = {
     // "21": "all"  — items whose explanation carries text the capture did not
     // print, written in the form's voice instead. The value names how much:
     // "all", "part", "objective" or "objective+discussion". Optional; the
     // engine draws the provenance line from it, so the wording lives in
     // assets/exam.js and every form says it the same way.
   };
   window.EXAM_DATA = {
     questions: QUESTIONS,
     images: IMAGES,
     answerKey: ANSWER_KEY,
     explanations: EXPLANATIONS,
     written: WRITTEN
   };
   })();
   ```

   Note that `data.js` carries no title, subtitle or id — that all lives in the
   manifest, so an exam's content file is purely content.

2. **Register it** in `exams/manifest.js`:

   ```js
   {
     slug: "medicine-form1",   // must match the folder name
     id: "medicine_form1",     // unique; saved progress + results filename
     title: "Medicine Practice Exam",
     label: "CMS Form 1",      // shown next to the item count
     items: 50
   }
   ```

   A form whose explanations are not its own, such as Family Medicine Form 1,
   whose answer document is unofficial commentary, also carries
   `explanationSource: "commentary"`. The start screen then says so in a note
   under the title. The wording lives in `assets/exam.js`, and `verify-exam`
   rejects a kind the engine does not know.

The landing page picks it up automatically, and it is reachable at
`exam.html?exam=medicine-form1`. Keep `id` unique so saved progress doesn't
collide between exams; the engine logs a console warning if `items` disagrees
with the number of questions actually in `data.js`.

Check the result before committing it:

```
node tools/verify-exam.mjs medicine-form1
```

That validates the manifest against the data, every item's choices, key,
exhibit and lab tables, and the HTML rules for explanations — and, where
Playwright is installed, answers the whole form from the key in Chromium and
expects a perfect score with a clean console.

`exams/CONVERTING.md` covers the other half: how a form gets turned into that
file in the first place, and the standard the existing exams were built to.
`tools/shotpack/` is for forms that only exist inside an app you cannot export
from, and turns a run of screenshots into per-item images to read back.

Every exam with exhibits keeps them as image files under its own `images/`
folder, referenced by relative path. The engine also accepts inline `data:`
URIs, but files are preferred: they keep `data.js` small enough to read and
diff, avoid the ~33% base64 overhead, and let git store each image once instead
of rewriting it into every revision of the data file.
