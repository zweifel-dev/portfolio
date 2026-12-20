# GlassSurface

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/glass-surface/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { GlassSurface } from './components/clever-fox/glass-surface/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

The rounded shoulder of the panel bends the underlying scene inward. Glints move with the pointer. Text and controls on the front face remain sharp.

```jsx
import { GlassSurface } from './index.js'

export function Panel() {
  return <GlassSurface radius={28} strength={21} style={{ padding: 40 }}>Studio</GlassSurface>
}
```

- The default div accepts a ref and native props. Use `as="button"` for actions. Place it over contrasting patterns or media and choose a legible foreground.
- Set `radius`, `strength` and `blur` in CSS pixels (default 32, 23 and 1.5). The effect generates a rounded displacement map without reading background pixels. Set strength to zero to use blur alone. Browsers without SVG backdrop filters keep a CSS blur when available.
- Reduced motion and `motion={false}` freeze the glint. Forced colors shows plain content. The Demo lets you toggle refraction by pressing the glass or adjust its strength via the range control.

[AC042 Liquid Glass](https://ui.aceternity.com/components/liquid-glass) and [RB098 Glass Surface](https://reactbits.dev/components/glass-surface)

## Magnifying a live scene

```jsx
<GlassSurface variant="magnifier" radius={98} strength={32} rendering="auto">
  <div style={{ background: '#193259', color: 'white', padding: 32 }}>
    <h2>Kyoto</h2>
    <p>Explore the evening print</p>
  </div>
</GlassSurface>
```

Put the artwork, text and controls **inside** the component. The magnifier samples only this scene. Move the pointer, tap or focus the group and use the arrow keys. Home recenters the lens. With reduced motion or `motion={false}`, taps and keyboard steps still reposition it. Selecting text, hovering over a control or moving keyboard focus inside the scene temporarily flattens the lens.

The lens radius defaults to 98 CSS pixels and fits within 47% of the shorter side. Strength ranges from flat at 0 to 3× magnification at 76, with a default of 23. Blur softens the rim. Give the scene an opaque background and set the host height or aspect ratio to fit your content.

The default `rendering="auto"` uses HTML in Canvas when available. Server rendering, forced colors, unsupported browsers and `rendering="overlay"` show the original interactive scene. Use the Lens variant below to refract an existing background outside the component.

## Lens

Use `variant="lens"` in a positioned parent containing media or text. The lens follows a pointer or touch within that parent. Set an accessible name and use the arrow keys to position it or Home to center it. Changing `radius` reshapes both the shell and the displacement map. The Lens example uses Roundness for a continuous circle-to-rectangle change. Reduced motion bypasses spring travel.

[RB094 Fluid Glass](https://reactbits.dev/components/fluid-glass)

## Icons

Use `variant="icon"` with an `aria-label` and a decorative SVG child. The compact host defaults to a native button. A dark opaque plate isolates the white glyph from the refracted scene, preserving contrast at every viewing angle. Pass `aria-pressed` to show a selected control. The Icons story previews transport selection without media playback.

[RB114 Glass Icons](https://reactbits.dev/components/glass-icons)

## Installed source

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
