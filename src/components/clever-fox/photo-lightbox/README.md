# PhotoLightbox

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/photo-lightbox/example.jsx'

export default function App() {
  return <Example />
}
```

The example uses inline landscape illustrations. Replace their data URLs with your images and update the descriptions to match.

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { PhotoLightbox } from './components/clever-fox/photo-lightbox/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

[TD029 · Image open tilt](https://transitions.dev/transitions/image-open-tilt/)

Press the left and right edges of the thumbnail in turn. The near edge lifts first and the highlight crosses the glass as the photograph levels out. Press Escape during the lift to send it back along the same path.

```jsx
import { PhotoLightbox } from './index.js'

<PhotoLightbox src="/ridge.jpg" alt="Snow on the north ridge" caption="North ridge · Early light" />
```

## API

| Prop | Behavior |
| --- | --- |
| `src`, `alt` | Image URL and meaningful description. The thumbnail is disabled until loaded. Changing the source starts a fresh viewer. |
| `caption` | Optional short text shown below both views. |
| `open`, `defaultOpen` | Control the dialog externally or initialize it when ready. Closed by default. |
| `onOpenChange(next)` | Receives a boolean when the user requests a change. |
| `disabled` | Prevent opening and hide an active viewer. Defaults to false. |
| `motion` | Set to false for immediate placement. Reduced motion and forced colors also skip the flight. |

Other DOM props, className and the forwarded ref target the root div. The thumbnail inherits the Fox UI theme. The full-screen native dialog uses a dark neutral surround. No animation dependencies.

## Input

Enter, Space or a tap opens the photo. The native modal confines focus. Use Escape, Close image or a tap on the viewing surface to return focus to the thumbnail. The origin is measured again during the return, including after a viewport resize.

## Installed source

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
