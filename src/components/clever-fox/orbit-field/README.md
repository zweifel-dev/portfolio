# OrbitField

## Run in your app

The example also uses `lucide-react`.

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/orbit-field/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { OrbitField } from './components/clever-fox/orbit-field/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

`<OrbitField rings={[{icons:['A','B'],speed:32},{icons:['C','D'],speed:17,direction:-1}]} label="Team roles" />` places each ring in a separate inclined plane. Pass noninteractive decorative icons, an accessible `label` and optional central children. Speeds are degrees per second. Direction defaults to 1. Change either without resetting the phase.

Move across the field to tip the orbit planes. Badges pass behind the center or in front of it and brighten as they approach. Pause stops orbital travel. The arrow buttons rotate every ring in 24-degree steps. Use `defaultPaused` to start at rest. Offscreen and hidden fields stop drawing. Reduced motion and forced colors keep manual steps. `motion={false}` gives a flat, still comparison.

## Photos

```jsx
<OrbitField
 photos={[{src:'/ridge.jpg',alt:'East ridge'}, {src:'/pass.jpg',alt:'High pass'}]}
 label="East ridge and high pass"
 path="M50 4 A46 46 0 1 1 49.99 4 Z"
 speed={22}
 direction={-1}
>Atlas</OrbitField>
```

Supply `photos` in place of rings and one closed SVG `path` inside a 100 by 100 view box. Leave space around the edge for the print borders. One complete trip is 360 degrees. The images stay upright while their positions follow equal distances along the route. The accessible `label` describes the whole arrangement. Manual steps remain available in this inclined view when motion is off.

[RB049 Orbit Images](https://reactbits.dev/animations/orbit-images)

## Installed source

Keep the shared tokens in `../_shared/tokens.css`. The component and example together need lucide-react.
