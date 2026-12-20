# LetterReveal

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/letter-reveal/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { LetterReveal } from './components/clever-fox/letter-reveal/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

Lift an entire phrase through a shallow arc. A split highlight catches each glyph as it moves, then clears at rest.

```jsx
import { LetterReveal } from './index.js'

export function Title() {
  return <LetterReveal as="h2" stagger={58}>Crossfade</LetterReveal>
}
```

- Pass a string and `unit="grapheme"` (default), `word` or `line`. The line mode measures wrapped rows and explicit line breaks. Use word mode when letters need connected shaping. Without Intl.Segmenter the text stays intact.
- Set duration (610), delay (0) and stagger (48) in milliseconds. Change `replay` to restart. Use `paused` to hold and resume. Set `progress` from 0 to 1 to scrub the entire timeline including delay. Demo pairs a heading with a delayed supporting line and a native range.
- The host defaults to a span and accepts a ref and native props. Assistive technology receives the complete source once. Reduced motion or `motion={false}` always shows the final text.

[MU027 Text Animate](https://magicui.design/docs/components/text-animate), [RB011 Split Text](https://reactbits.dev/text-animations/split-text) and [TD018 Texts reveal](https://transitions.dev/transitions/texts-reveal)

## Generate

`<LetterReveal as="h2" variant="generate">Every word arrives.</LetterReveal>` resolves successive words from a horizontal haze. The leading and trailing edges separate briefly before the glint clears. The stagger defaults to 122 ms. Use Generate to replay the sequence or move Scrub in either direction. The ordinary progress, pause and reduced motion rules apply.

## Dia

`<LetterReveal as="h2" variant="dia">Your heading</LetterReveal>` raises each line from soft focus. Words sharing a measured baseline rise and settle together. Reflow updates the groups. Supply explicit line breaks to hold the same cadence at wider sizes. The defaults are 770 ms for a line and 228 ms between lines. Move the Dia slider to compare the elevations.

## Blur

`<LetterReveal as="h2" variant="blur">Bring the horizon into focus.</LetterReveal>` waits until the heading enters the viewport. A soft halo contracts around each word before it reaches full clarity. Leaving mid-reveal suspends the timeline. Returning resumes the same point. Change `replay` for a fresh entrance.

The default duration is 840 ms with 137 ms between words. Controlled `progress` bypasses observation. Without IntersectionObserver, playback begins on mount. Reduced motion, forced colors and static rendering keep the complete text.

## Installed source

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
