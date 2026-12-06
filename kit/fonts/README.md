# Fonts — Fredoka + Lexend (SIL Open Font License 1.1)

Both fonts are from Google Fonts and are licensed under the SIL Open
Font License, so they can be bundled and used in this prototype.

- `Fredoka-Variable.ttf` — display font, for headings and kid moments.
  Variable weight 300–700, width axis included. Use 500–600 for
  headings, 600 for the LIFE-FI wordmark and big questions.
  Source: https://github.com/google/fonts/raw/main/ofl/fredoka/Fredoka%5Bwdth%2Cwght%5D.ttf
- `Lexend-Variable.ttf` — body font, for everything you read.
  Variable weight 100–900. Use 400 for body, 500–600 for labels
  and buttons. Source: https://github.com/google/fonts/raw/main/ofl/lexend/Lexend%5Bwght%5D.ttf

How to use them (self-hosted, no Google Fonts CDN — the prototype
must work offline in a classroom):

```css
@font-face {
  font-family: "Fredoka";
  src: url("/fonts/Fredoka-Variable.ttf") format("truetype-variations");
  font-weight: 300 700;
  font-display: swap;
}
@font-face {
  font-family: "Lexend";
  src: url("/fonts/Lexend-Variable.ttf") format("truetype-variations");
  font-weight: 100 900;
  font-display: swap;
}
```

Do not substitute another display font. The Foundations board is
explicit: Fredoka replaces the hand-lettered display font peers
found hard to read, and Lexend is the reading font — wide letter
shapes, generous spacing, helpful for readers like Jaiden who are
slightly behind grade level.
