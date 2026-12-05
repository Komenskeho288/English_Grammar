# English Grammar: Build the Sentence

Translate a Czech sentence into English by filling in the empty boxes. Tap any box, in any order, and choose the right word. Levels A1 to B2, each split into grammar sets. Students pick one set, several sets, a whole level, or the sets for a textbook unit. There is a timer for each sentence. Results stay on the student's own device.

Live site: https://komenskeho288.github.io/English_Grammar/
Part of the English sites: https://komenskeho288.github.io/

## Editing the sentences

All sentences are in four plain text files in the `sets` folder:

| File | Level | Options per box |
|---|---|---|
| `sets/a1.txt` | A1 | 4 |
| `sets/a2.txt` | A2 | 6 |
| `sets/b1.txt` | B1 | 4 |
| `sets/b2.txt` | B2 | 4 |

To change a sentence, open the file on GitHub, click the pencil icon, edit, and click **Commit changes**. The site shows the change within a few minutes (reload the page).

How a line works:

```
Kde bydlíš? = Where do{does|are|did} you live{lives|living} ?
```

- Czech sentence, then ` = `, then the English sentence.
- Put a space before `. , ? !`
- Wrong options go in `{ }` straight after a word, separated by `|`. The first ones are used first.
- Words without `{ }` get wrong options made automatically (other forms of the word, similar real words, words from the same sentence).
- Join words into one box with `_`, e.g. `is_sleeping{sleeps|sleep|slept}`. Each wrong option must then replace the whole group.
- Names and numbers are filled in for the student.
- A new set starts with a line like `## B1-23 | title of the set | Level 4, Unit 2`. "Level" is the book number; sets without a unit use `-`.
- Lines starting with `#` are notes and are ignored.

Rules we follow: every wrong option must really be wrong, never offer a wrong option that could be the start of a correct answer (for example no "must" for "mustn't"), British spelling, and keep sentences easy to translate so that the grammar is the hard part.

## Files

- `index.html` – the page
- `app.js` – the exercise
- `engine.js` – reads the sentence files and makes the wrong options
- `words.txt` – word list used to find similar real words

All sentences are our own. No AI features.
