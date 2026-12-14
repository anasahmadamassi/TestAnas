# Mafia role cards: Art Deco noir series

A 2.5 × 3.5 card template: matte black background, burgundy `#7A0E1A`, antique gold `#C9A24B` foil, a smoky texture, a double gold frame with Art Deco corners, a gold title on a burgundy plaque, a spotlit silhouette inside a deco arch, and an italic caption on a gold ribbon.

```
node generate.js           # writes out/<lang>/svg/<role>.svg (vector, any size), lang = ar, en
node render.js [s] [lang]  # writes out/<lang>/png/<role>.png at 500·s × 700·s px (default s=6 → 3000×4200, 1200 dpi)
                           # s=11.43 → ~5715×8000 ("8k" tall)
```

Roles included: المافيا / MAFIA, المحقّق / DETECTIVE, الطبيب / DOCTOR, المواطن / CIVILIAN, and a blank `template` (`[اسم الدور]` / `[نص الدور]`).
To add a role, add an entry to `ROLES` in `generate.js` with `[name, caption]` for each language (`ar`, `en`) and a `symbol()` that draws the silhouette.

Fonts: Arabic uses Reem Kufi Bold (a geometric Kufi that suits Art Deco) for titles and Amiri Italic for captions. English uses Cinzel Bold and Playfair Display Italic. All are SIL Open Font License. They are subset and embedded in each SVG.
