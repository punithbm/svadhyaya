# svādhyāya

Read the Bhagavad Gita verse by verse with Swami Sarvapriyananda's classes from the Vedanta Society of New York, and practise chanting each verse. English and Kannada.

- 700 verses in Devanagari, Kannada script and IAST, with Swami Sivananda's English and a Kannada meaning (machine-assisted draft, open to corrections).
- Each verse links to the class(es) where Swami teaches it (177 classes, chapters 1 to 15 so far), played in YouTube's embed.
- "Chant with Swami": mark where he chants in a class and loop it with a pause to repeat after him.
- Recitation drill on the device's own Sanskrit/Hindi voice: a piece, a pause for you, repeat.

Unofficial. Not affiliated with the Vedanta Society of New York or the Ramakrishna Order. No voice is synthesised in Swami's name.

## Develop

```sh
pnpm install
pnpm data      # data/raw -> src/data
pnpm dev
```

New classes: `python3 scripts/update-lectures.py && pnpm data`.

Kannada meanings live in `data/kannada/kn-NN.json`. Corrections are welcome as issues or PRs.

## Sources

Sanskrit and English from [gita/gita](https://github.com/gita/gita) (Unlicense). Class titles, durations and chapter markers from the [playlist](https://www.youtube.com/playlist?list=PLDqahtm2vA72IzPW1nuJohTvoTGCJUKGR).
