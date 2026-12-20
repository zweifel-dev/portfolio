# PreviewLink

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/preview-link/example.jsx'

export default function App() {
  return <Example />
}
```

The example uses inline landscape illustrations. Replace their data URLs with your images and update the descriptions to match.

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { PreviewLink } from './components/clever-fox/preview-link/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

A small print lifts away from the patterned backing when you approach the destination. The photograph moves in the opposite direction inside the frame, and a reflection travels across the surface. The link and its focus outline stay still.

```jsx
import { PreviewLink } from './index.js'

export function Destination() {
  return <PreviewLink href="/field-notes" src="/field.jpg">Field notes</PreviewLink>
}
```

Supply a native `href`, descriptive link text and a decorative `src`. Set `current` for the selected page. A router can prevent the default click to update local state. The ref and anchor props apply to the link. Missing photos leave a placeholder and preserve navigation.

Hover over Canyon and move from one end of the row to the other. Tab through the links to lift each print. Tap or press Enter to select a destination. The current photo remains enlarged after leaving. Set `motion={false}` to remove parallax and transitions. Reduced motion does this automatically. Comparison shows the same destinations as simple links.

[AC017 Hover Image Links](https://ui.aceternity.com/interactions/hover-image-links)
## Expand a thumbnail (AC114)

Pass `preview={{ label: 'Preview route', title: 'Lake circuit', alt: 'A path beside a lake', description: '7 km loop', fallback: 'No photo available' }}`. The adjacent button opens a Fox UI Popover. The supplied image sharpens under a moving reflection as the panel unfolds. Missing or failed images leave a text fallback alongside the description. No remote metadata is requested.

In **Thumbnail**, open Preview route and press Escape. Toggle Simulate missing image and open it again. The link itself still navigates directly. [Link Preview brief](https://ui.aceternity.com/components/link-preview)

## Installed source

This component shares `popover` with other components in this folder. Keep those sibling folders alongside this one.

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
