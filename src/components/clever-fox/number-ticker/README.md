# NumberTicker

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/number-ticker/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { NumberTicker } from './components/clever-fox/number-ticker/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

A mechanical readout for changing measurements. The smallest digit turns continuously. Higher wheels catch in sequence as the reading approaches a carry, so crossing 10,000 brings the entire bank of nines into motion. Each face sits 36 degrees from its neighbor. Tabular windows hold the digits in place while punctuation stays upright.

## Usage

No optional dependencies are required.

```jsx
import { NumberTicker } from './index.js'

export function Altitude({ meters }) {
  return (
    <p>
      Altitude <NumberTicker value={meters} startValue={9997.5} precision={1} duration={1700} /> m
    </p>
  )
}
```

## Behavior

- `value` is a finite number, defaulting to 0. Other values display an em dash. `startValue` seeds the first roll and defaults to 0.
- `duration` defaults to 1450 ms per update. Reversing mid-roll starts from the current unrounded reading. The previous speed contributes to the carry window for the first 95 ms of the new roll.
- `locale` defaults to `en-US`. `Intl.NumberFormat.formatToParts` supplies localized digits, signs and separators. `precision` sets fixed decimal places, defaulting to 0 and clamped to 0–20 for integers. `grouping` defaults to true and `useGrouping` overrides it.
- `whenVisible` defaults to true and waits for the first intersection. Without IntersectionObserver or with `whenVisible={false}`, the first roll starts immediately.
- `motion={false}`, a nonpositive duration, reduced motion, forced colors or a hidden document settle the value immediately.
- The ref, class name and native attributes go to the wrapping span. Type and color inherit from the surrounding text. Right-align readings in a field wide enough for the longest formatted value.

## Accessibility and verification

Server rendering and screen readers receive the formatted target immediately. The rolling faces are hidden from assistive technology. If a changed result needs announcing, put the labeled measurement in a polite live region. The ticker itself makes no live announcements.

In Demo, tap Descend and press Space on Climb before the roll finishes. Watch the carry reverse across 10,000. Comparison includes a plain reading, and Locales lets you cross zero in German, Indian English and Egyptian Arabic. The visual readout exposes `data-value` and `data-running` for tests.

## References

[MU032 Number Ticker](https://magicui.design/docs/components/number-ticker), [RU010 Animated counter](https://rareui.com/components/animatedcounter) and [RB033 Count Up](https://reactbits.dev/text-animations/count-up) inform the shared brief.
## Speed

Set `variant="speed"` for [AC012 Speed Counter](https://ui.aceternity.com/interactions/speed-counter). Try +4, then +160. Small corrections settle early. Larger changes add time logarithmically up to `duration` and turn the drums faster. Each place leaves a directional light trail in proportion to its speed, which clears as the exact target locks in. The visual readout reports the current absolute rate in units per second via `data-speed`.
## Wheel

Use `variant="wheel"` for independently driven columns. Set `currency="USD"` and `precision={2}` to display cents. Currency symbols, signs and separators come from the target format and stay fixed while each changed digit turns. The readout's `data-value` carries that target throughout the turn. Unchanged places stay locked. Each moving drum passes its stop by at most one tenth of a face before settling. A new bid picks up the exact fractional rotation of every column. The default duration is 850 ms.

Try +1¢ across the carry, then reverse a $25 bid midway through. This combines [RB118 Counter](https://reactbits.dev/components/counter), [TD002 Number pop-in](https://transitions.dev/transitions/number-pop-in/) and [TD033 Spinning counter](https://transitions.dev/transitions/spinning-counter/).
## Subtle

Set `variant="subtle"` for [TD034 Number subtle change](https://transitions.dev/transitions/number-subtle-change/). The digits share the same baseline throughout. Only the ink of changed numerals dissolves. A short delay between places traces a carry from right to left. Interrupting a change retains the current mixture of glyphs. Signs and grouping marks switch to the target format as the blend starts. Right-align the readout to keep the decimal point fixed as leading places appear or disappear. The default duration is 460 ms.

In Subtle, try +1¢, then −1¢ halfway through the change. Reverse the sign and check that all digit positions stay fixed.

## Installed source

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
