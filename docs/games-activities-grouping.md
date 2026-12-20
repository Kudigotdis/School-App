# School App — Games & Activities Grouping

**Assumption used:** each game has one home so the same game is not duplicated in both the School Hub and Dictionary. The Dictionary remains the gateway tile in the School Hub; its **Activities** tab is the single home for word/language games. All maths, memory, study and knowledge games live in **School Hub -> Learn & Play**.

## Grouping model

| Group | Where it lives | What goes there |
|---|---|---|
| **Dictionary -> Activities** | Inside `1_Dictionary_App.html` | Word, spelling, alphabet, letter-matching and vocabulary games |
| **School Hub -> Learn & Play** | `0-School_Portal_Main.html` -> `APPS` array, default `learn` bucket | Maths, numeracy, memory, logic, study tools, trivia |
| **School Hub -> School Life & Teams** | Hub `life` bucket | School Arena, clubs, sports, fixtures, houses, awards |
| **School Hub -> School Info & Ops** | Hub `info` bucket | Staff directory, transport, records, calendar, contacts, etc. |

## 1. Dictionary -> Activities tab

These are the word/language games. Listed in Dictionary Activities, not as School Hub tiles.

| Game | File | Notes |
|---|---|---|
| Wordplay | `HUB/2_Game_Wordplay.html` | Existing HUB game; moved to Dictionary Activities (removed from Hub tile list) |
| Word Scramble | `HUB/10_Word_Scramble.html` | Existing HUB game; moved to Dictionary Activities |
| Spelling Bee | `HUB/11_Spelling_Bee.html` | Existing HUB game; moved to Dictionary Activities |
| Synonym & Antonym Challenge | `HUB/12_Synonym_Antonym_Challenge.html` | Existing HUB game; moved to Dictionary Activities |
| Word Builder | `HUB/13_Word_Builder.html` | Existing HUB game; moved to Dictionary Activities |
| Alphabetical Adventure | `HUB/18_Alphabetical_Adventure.html` | New; alphabet order / letter sequencing (renamed to safe slug) |
| Build-a-Word — Letter Arrangement | `HUB/19_Build_A_Word_Letter_Arrangement.html` | New; spelling / letter arrangement (renamed to safe slug) |
| Drag & Drop Letters — Letter Matching | `HUB/20_Drag_And_Drop_Letters_Matching.html` | New; letter recognition / matching (renamed to safe slug) |

Suggested Activities sub-groups inside Dictionary:
- **Word Play & Spelling:** Wordplay, Word Scramble, Spelling Bee, Word Builder, Build-a-Word
- **Word Relationships:** Synonym & Antonym Challenge
- **Alphabet & Letter Skills:** Alphabetical Adventure, Drag & Drop Letters

## 2. School Hub -> Learn & Play

Maths, memory, study tools, trivia. New tiles added to `APPS` in `0-School_Portal_Main.html` (default `learn` bucket).

### Maths & Numeracy
- Existing: Mathsplay (`HUB/3_Game_Mathsplay.html`), Times Tables Arena (`HUB/14_Times_Tables_Arena.html`), Fraction Workshop (`HUB/15_Fraction_Workshop.html`), Number Sequences (`HUB/16_Number_Sequences.html`), Equation Quest (`HUB/17_Equation_Quest.html`)
- New: Game of Sums (`HUB/21_Game_Of_Sums.html`), Set Sizes — Shapes (`HUB/22_Set_Sizes_Shapes.html`), Arithmetic 0–18 (`HUB/23_Arithmetic_0_18_Add_Subtract.html`), Place-Value Builders (`HUB/24_Place_Value_Builders.html`), Fraction Bridge (`HUB/25_Fraction_Bridge.html`), Clockwork Critters (`HUB/26_Clockwork_Critters.html`), Math Meteor Patrol (`HUB/27_Math_Meteor_Patrol.html`)

### Memory & Logic
- Triple Number Memory (`HUB/28_Triple_Number_Memory.html`)
- Memory Match — Letters, Numbers & Animals (`HUB/29_Memory_Match_Letters_Numbers_Animals.html`)

### Study Tools (existing)
- Study Notes, Homework & Prep, Study Timer, Kit Checklist, Exam Countdown

### Knowledge (existing)
- Fact Trivia

## 3. School Hub -> School Life & Teams
No change: School Arena + Clubs & Societies, Sports & Teams, Fixtures & Results, School Houses, Academic Awards.

## 4. School Hub -> School Info & Ops
No change: information/records tiles.

## 5. Duplicate / overlap decisions (applied)

| Overlap | Decision |
|---|---|
| `HUB/16_Number_Sequences.html`, `30_Number_Sequence_Missing_Number.html`, `31_Number_Trail.html` | Keep `HUB/16_Number_Sequences.html` as the canonical Hub tile. The two new sequence games were renamed to safe slugs but **not** added to Hub/Dictionary navigation (unlinked duplicates). |
| `HUB/13_Word_Builder.html` vs `HUB/19_Build_A_Word_Letter_Arrangement.html` | Both kept in Dictionary Activities with clear labels. |
| `HUB/15_Fraction_Workshop.html` vs `HUB/25_Fraction_Bridge.html` | Both kept (practice vs comparison). |
| `HUB/29_Memory_Match_Letters_Numbers_Animals.html` vs `HUB/28_Triple_Number_Memory.html` | Both kept under Learn & Play (Memory & Logic). |
| `HUB/23_Arithmetic_0_18_Add_Subtract.html` vs `HUB/27_Math_Meteor_Patrol.html` | Both kept (different scope/feel). |

## 6. Implementation notes

- `0-School_Portal_Main.html`: removed 5 word-game tiles from `APPS`; added 9 new Learn & Play tiles; kept Dictionary first and School Arena in `life` bucket.
- `1_Dictionary_App.html`: Activities tab now shows grouped external word/letter game links (Dictionary is the single home for those HUB word games) and keeps existing built-in dictionary practice games below.
- New HUB files renamed to safe numbered slugs (spaces/em dashes removed).
- `PROJECT_FILES.md` updated (tally + entries) as part of this change.
