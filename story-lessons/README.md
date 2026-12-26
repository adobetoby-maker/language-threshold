# Kindled · story sampler and fantasy word packs

Source for the standalone bilingual scene player and two 52-card download pages. These files live outside the published homepage. The private editorial material, generated decks, recordings and artwork stay in the author's workspace. No publication or distribution rights are implied by this source snapshot.

Run from this directory with Python 3.12, genanki, Anki's Python library, Node, Playwright, Chrome and FFmpeg. Restore the matching input snapshot with `python3 restore.py "/path/to/Kindled Story Lessons"`. Set FILM to the local Jab and Tonk production directory containing the chapter 1 recordings and art.

```sh
mkdir -p Downloads/art Downloads/audio
python3 studio/assemble.py
python3 studio/packs.py
python3 studio/downloads.py
node studio/print.cjs
python3 studio/filepreview.py
python3 studio/check_decks.py
node studio/test_downloads.cjs
```

Open Kindled.html or either language page in Downloads. Each language keeps its own sentence boundaries and local progress.
