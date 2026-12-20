# CompareSlider

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/compare-slider/example.jsx'

export default function App() {
  return <Example />
}
```

The example uses inline landscape illustrations. Replace their data URLs with your images and update the descriptions to match.

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { CompareSlider } from './components/clever-fox/compare-slider/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

Drag the glass grip through the lake. The divider bends around the point you grabbed. Its ends follow under tension and settle back to the exact split. Both image boxes remain full size throughout.

```jsx
import { CompareSlider } from './index.js'

export function Retouch({ original, edit }) {
  return <CompareSlider before={original} after={edit} label="Image retouch" />
}
```

Pass aligned image URLs or noninteractive visual nodes. `beforeLabel` and `afterLabel` identify the left and right versions. The slider exposes both percentages. The forwarded ref targets the slider. Supply a descriptive `label` and describe any essential visual differences in surrounding copy.

The left proportion ranges from 0 to 100. Use `value` for controlled input, `defaultValue` for initial local state and `onValueChange(percent)` to receive edits. Tap or drag horizontally. Arrows use `step` (default 1), Page keys move ten points, Home and End expose one complete view. Reduced motion, forced colors and `motion={false}` remove the elastic response.

[AC014 Compare Slider](https://ui.aceternity.com/interactions/compare-slider) and [AC125 Compare](https://ui.aceternity.com/components/compare) share this control. Demo uses the local Unsplash lake credited in the repository README.

## Installed source

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
