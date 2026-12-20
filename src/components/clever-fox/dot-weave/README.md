# DotWeave

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/dot-weave/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { DotWeave } from './components/clever-fox/dot-weave/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

`<DotWeave spacing={18} radius={1.5} contrast={0.4} color="#dfefff">…</DotWeave>` repeats one dot at the center of each square tile. Choose pixel spacing and radius. Contrast is opacity between zero and one. The mask prop accepts a CSS mask image.

A narrow ring of light follows a pointer or keyboard focus and brightens on activation. The pattern stays on the same grid when the light passes. The decorative layer ignores hits. The clock stops when the light fades or the document hides. Reduced motion and motion={false} keep a static pattern.

## Grid

Set `variant="grid"` for crossing lines with a shared pitch, color and mask. Intersections occupy the same coordinates as the dots. Radius sets the line weight, spacing the distance between line centers.

The canvas patterns below share the same native child interactions, CSS color and mask. Pointer input, touch, focus or activation energize the field. Pulses retrigger independently up to three at once. The animation clock stops at rest, when offscreen or when the document is hidden. Pass `paused` to freeze in place. Controlled parameter changes interpolate from the current shape. With reduced motion or `motion={false}`, changes apply immediately.

## Crossings

Dot centers coincide with line crossings at every spacing. Adjust `spacing` in pixels to scale both together. Activation lights the conductors and flares at each contact.

```jsx
<DotWeave variant="crossings" spacing={24} radius={2}>
  <button type="button">Switchboard</button>
</DotWeave>
```

Inspired by AB002 Background Grid with Dots.

## Vertical

Fade the dots toward the bottom, or set `reverse` to fade toward the top. The `fade` fraction (0.05–1) sets how much of the height contains the falloff. Steer the light to draw small streaks through the mask. Reversing the gradient also reverses their motion.

```jsx
<DotWeave variant="vertical" spacing={16} reverse fade={0.8}>
  <button type="button">Downpour</button>
</DotWeave>
```

Inspired by AB003 Background Dots Masked Vertical.

## Focus

A soft radial crop follows your hand and returns to its configured center. Activation tilts the dots as an iris opens. Use fractions between 0 and 1 for `focusX` and `focusY` and a CSS pixel value for `focusRadius`. `softness` sets the fraction of the radius containing the feathered edge (0.01–1).

```jsx
<DotWeave variant="focus" focusX={0.6} focusY={0.45} focusRadius={150} softness={0.7}>
  <button type="button">Aperture</button>
</DotWeave>
```

Inspired by AB004 Background Dots Masked.

## Rules

Fine horizontal rules behave like strings. Drag a bow across them, then pluck to send two damped waves in opposite directions. `lineSpacing` is the line interval in pixels, independent of `spacing` when supplied. Set `stroke` for line weight.

```jsx
<DotWeave variant="rules" spacing={28} lineSpacing={12} stroke={1}>
  <button type="button">Resonance</button>
</DotWeave>
```

Inspired by AB006 Background Lines.

## Skew

Tilt the linework by setting `skew` in degrees, between −68 and 68. The projected run and maximum local displacement determine how many lines extend past each edge. Interaction briefly separates the blue and magenta reflections. Reverse the sign during the sweep to interrupt the shear.

```jsx
<DotWeave variant="skew" skew={38} lineSpacing={14} stroke={1.2}>
  <button type="button">Bias cut</button>
</DotWeave>
```

Inspired by AB009 Background With Skewed Lines.

## Blocks

Each inclined plate is measured in CSS pixels. `blockWidth`, `blockHeight`, `gap` and `skew` set the dimensions, normal separation and shear angle. The horizontal pitch compensates for the angle so the visible gap stays consistent on small screens. Touch or activate to raise a row of plates in relief.

```jsx
<DotWeave variant="blocks" blockWidth={42} blockHeight={20} gap={4} skew={28}>
  <button type="button">Relief</button>
</DotWeave>
```

Inspired by AB010 Background With Skewed Rectangles.

## Scales

Repeat short metal hatches in horizontal, vertical or diagonal rows using `direction`. The hatches turn together when you switch direction. Input twists their tips and moves each specular highlight away from its shadow. Control hatch weight via `stroke` and pitch via `spacing`.

```jsx
<DotWeave variant="scales" spacing={18} stroke={3} direction="diagonal">
  <button type="button">Grain</button>
</DotWeave>
```

Inspired by AC025 Scales.

## Offset

The origin is the top-left corner plus `offsetX` and `offsetY` in CSS pixels. These offsets are independent of `spacing` and `stroke`. Hover or focus to bend the surface. Activation sends an impulse out of the well. Both line families use the same displacement at every intersection.

```jsx
<DotWeave variant="offset" spacing={24} offsetX={8} offsetY={12} stroke={1.4}>
  <button type="button">Gravity well</button>
</DotWeave>
```

Inspired by MU056 Grid Pattern.

## Hexagons

`spacing` is the center-to-center distance between neighboring regular hexagons. A staggered perimeter keeps the field covered at the edges after resize. Each cell opens six hinged blades to reveal a luminous core. Move to open nearby cells or activate to spread the opening across the sheet.

```jsx
<DotWeave variant="hexagons" spacing={36} stroke={1}>
  <button type="button">Iris bank</button>
</DotWeave>
```

Inspired by MU057 Hexagon Pattern.

## Stripes

`stripeWidth` sets the width of each ribbon, capped at `spacing`. `angle` is measured in degrees clockwise from horizontal. The stripe bed extends beyond all corners, then clips to the rounded container. Move across the bands to roll their edges into the light. Activating the surface sends a fold across the sheet.

```jsx
<DotWeave variant="stripes" spacing={24} stripeWidth={10} angle={-32}>
  <button type="button">Satin fold</button>
</DotWeave>
```

Inspired by MU058 Striped Pattern.

## Installed source

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
