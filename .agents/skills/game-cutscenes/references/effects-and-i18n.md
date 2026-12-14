# Effects, centered text, RTL and localization

Read this only when the user asks for shaking/waving/colored words, per-line centered text,
Arabic/Hebrew (right-to-left) text, or translated strings.

## Per-word effects (shake, wave, color)
One Phaser Text object has one style, so it cannot color or shake a single word.
Two workable approaches:
1. **Segments**: split the line into segments by tag (`[shake]doom[/shake]`), create one Text per
   segment at positions measured with a ghost text, and reveal them in order. Shake = small random
   offset each frame, wave = `y += sin(time*0.008 + i*0.5) * 3`.
2. **Per-character objects**: one Text/BitmapText per character. Most flexible, most objects. Fine for
   titles and short lines, avoid it for long dialogue.
Keep the tag parser separate from the control codes in TypewriterText.js and strip tags before
measuring and wrapping, otherwise the wrap width is wrong.

## Centered lines
A single Text re-centers its partial line on every new character, so the text slides sideways while
typing. TypewriterText avoids this by keeping the text left-aligned and positioning the whole block
with the `centerX` option (the block is centered, the lines inside it are left-aligned). That is right
for titles and single lines. True per-line centering of multi-line text needs per-line Text objects.

## Right-to-left languages (Arabic, Hebrew)
- Set `rtl: true` in the Phaser text style and right-align the block (origin x = 1).
- The reveal order works on the logical string, which is correct for RTL, but Arabic letters change
  shape depending on their neighbors, so the last visible letter shows its final form and then changes
  when the next letter arrives. That flicker is inherent and normal.
- Use a font that actually contains the glyphs, and test with real strings.

## Localization
Keep every cutscene line in a string table keyed by id and pass `t('boss.intro.1')` as `text`.
Control codes (`{pause:500}`) live inside the translated string, so translators can re-time lines.
Re-check wrapping per language: `maxWidth` wrapping is measured at runtime, so it adapts automatically.

## Emoji / special symbols
TypewriterText iterates code points, so emoji never split in half. Make sure the font renders them,
otherwise they appear as boxes regardless of the typing code.
