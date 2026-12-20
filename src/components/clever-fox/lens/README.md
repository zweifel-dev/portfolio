# Lens

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/lens/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { Lens } from './components/clever-fox/lens/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

Inspect a small detail without losing the surrounding image or video. A circular magnifier follows the pointer. At the boundary the rim stops while the sample keeps moving, so the detail under the pointer stays aligned with the source.

[AC129 · Lens](https://ui.aceternity.com/components/lens), [MU012 · Lens](https://magicui.design/docs/components/lens) and [RB130 · Focus Lens](https://reactbits.dev/micro/focus-lens)

## Usage

React and React DOM come from the host. Lens uses a native image or video and a canvas. No extra graphics or playback dependency is required.

```jsx
import { Lens } from './index.js'

export function Inspect() {
  return (
    <>
      <Lens
        src="/instruments/dial.jpg"
        alt="Calibrated heading dial at 38 degrees"
        zoom={2.5}
        diameter={206}
        defaultPosition={{ x: 0.6, y: 0.25 }}
      />
      <Lens
        type="video"
        src="/instruments/test.webm"
        alt="Moving needle on the calibration scale"
        mediaProps={{ loop: true }}
      />
    </>
  )
}
```

## API

| Prop | Behavior |
| --- | --- |
| `src` | Image or video URL. For a live video stream, omit this and set the forwarded video's `srcObject`. The caller owns the stream and its tracks. |
| `alt` | Description of the image or accessible video label. The decorative magnifier stays outside the accessibility tree. |
| `type` | Defaults to `image`. Use `video` for native playback. |
| `zoom` | Magnification factor. Defaults to 2.5 and must be finite and greater than 1. |
| `distortion` | Radial curvature between 0 (default) and 1. See Focus below. |
| `diameter` | Positive maximum diameter in CSS pixels. Defaults to 196. The optic shrinks to at most 72% of the shorter side, keeping the surrounding detail visible on phones. |
| `defaultPosition` | Initial `{ x, y }` relative to the top left. Both values range from 0 to 1 and default to 0.5. |
| `defaultVisible` | Start with magnification enabled by default. Pass `false` to start with the source alone. |
| `mediaProps` | Extra native media attributes and events. Video defaults to muted inline playback with a separate play/pause control. Set `controls: true` to use the browser controls instead. |
| `className`, ref | Class on the outer wrapper and ref to the native image or video. |

Keep the media at its intrinsic aspect ratio. The sample maps directly to the displayed rectangle. Cropping the source separately with `object-fit: cover` would change that mapping. Use a source with enough resolution for the desired magnification.

## Interaction and review

Move over the source or drag with a mouse or finger. Hover eases toward the latest coordinate. A held pointer has direct control. Canceling a drag restores its starting position. The last position remains available when the pointer leaves. Turn the lens off to restore touch scrolling over the media.

Tab to the Lens button. Use arrows to move by 4% or Shift with an arrow for 15%. Home centers the lens. Escape hides it. Space or Enter toggles it. Reduced motion disables position easing and reveal transitions. The rim and reflection stay visible in forced colors, with a system focus outline.

**Demo** uses an original vector heading instrument. Follow the pointer tip, then inspect the fine scale and adjustment dials. **Comparison** places the plain instrument above the interactive version.

**Video** generates a local test pattern from a canvas stream. Press Play video. The counter at the center and the reference counter in the corner are drawn in the same source frame. Pause, move the lens, then press Home to compare them. The demo reports if the browser lacks canvas stream capture. Normal video URLs do not require this feature.

The lens draws directly from the displayed video on each presented frame, falling back to animation frames during playback. Pausing or seeking redraws the current frame. Magnification stops scheduling frames while hidden or offscreen. Unmount disconnects observers and cancels outstanding callbacks. If the media fails or canvas rendering is unavailable, a status message explains what could not be shown.

## Focus

Set `distortion={0.78}` to bend the peripheral image back toward the surface beneath the glass. The central 38% of the radius keeps its full optical power. Drag or use the lens button’s arrow keys to move over fine type. The Focus story lets you compare curvature from 0 (default, straight magnification) through 1 (the rim meets the source).

Curved optics sample an offscreen texture and cap the lens at 384 physical pixels to bound work. Use a same-origin source or pass `mediaProps={{ crossOrigin: 'anonymous' }}` with a CORS-enabled host. If pixels cannot be read the ordinary lens still works. Reduced motion skips travel while retaining the selected optics.

## Installed source

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
