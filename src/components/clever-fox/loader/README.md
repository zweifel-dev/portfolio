# Loader

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/loader/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { Loader } from './components/clever-fox/loader/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

An indeterminate status light for work with no known completion percentage. A bead circles a polished core on a tilted ring. The core hides the far side of the orbit, and a reflection travels over its near side. The bead turns against its orbit to keep a round profile.

## Usage

```jsx
import { Loader } from './index.js'

export function MapActivity({ pending }) {
  return <Loader active={pending} label="Rendering map" />
}
```

Keep the loader mounted and change `active`. A task that finishes during the initial delay produces neither a flash nor a loading announcement. On completion the label clears immediately and the light fades out over 230 ms. If work resumes during that fade, the same orbit brightens again at its current angle.

| Prop | Behavior |
| --- | --- |
| `active` | Boolean pending state. Defaults to true. |
| `delay` | Milliseconds before the first reveal. Defaults to 160. Use 0 to show the light from the first render. |
| `label` | One short spoken status. Defaults to “Loading”. |
| `size` | Width and height as a pixel number or CSS length. Defaults to 32. The slot keeps its size when idle. |
| `motion` | Set to false to skip orbit and fades. Reduced motion also shows a stationary indicator. |

The ref, class name, styles and other span attributes apply to the status element. Adjust `--fox-loader-blue` and `--fox-loader-ice` for the two ends of the trail. The component uses React and CSS with no optional dependencies.

## Accessibility

There is one polite, atomic status region. Only the text changes with the task, and the artwork stays hidden from assistive technology. If you show the same label beside the loader, hide the duplicate from screen readers. Keep this status region outside a busy container whose announcements are deferred. Loading never moves focus. The application owns any success, retry or error message.

## Review

In **Demo**, press Stop and immediately press Start to catch the fading bead. Stop, wait until Quick task becomes available, then activate it. That 80 ms request finishes before the demo's 260 ms reveal delay. Press Start and let it run to see the full entry. Use Tab and Enter or Space for the same actions. **Comparison** pairs a native indeterminate progress bar with the compact light. **Still** shows the stationary version.

The [AC098 loader](https://ui.aceternity.com/components/loader) and [TD055 spinner](https://transitions.dev/transitions/spinner/) briefs share this implementation.

## Matrix

Use `variant="matrix"` for a four-by-four field of luminous beads. The default variant remains `orbit`. Choose `pattern="ripple"` (default), `"diagonal"` or `"spiral"`. In **Matrix**, change the pattern during a pulse and watch the same beads ease into a new sequence. Stop freezes the movement as the artwork fades. Restarting continues from the previous phase. The selector and buttons belong to the demo. The public loader stays noninteractive and exposes one status.

## Wave

Pass `variant="wave"` for a travelling wave across 21 polished fins. The `size` prop sets its width. Height is 52% of that width. It reserves this space while waiting and releases both dimensions after completion. Set `reverse` to true to change direction. The fins coast to a stop before accelerating the other way.

In **Wave**, tap Reverse twice in quick succession, then press Stop. Try Start before the fade ends to recover the last crest. Reduced motion leaves a still wave while work is active.

## Web

Choose `variant="web"` for a network with eight spokes and two curved hoops. Two signals travel the same continuous path, half a circuit apart. Nearby nodes brighten as the cyan signal arrives. Pass `tension` between 0 and 1 (default 0.5) to draw the inner hoop outward and tighten the connecting strands. The `reverse` prop works here too.

In **Web**, drag Tension or use the arrow keys while the signals cross the center. Reverse to send both traces back over the same strands. Stop immediately ends the trace and clears the announcement. The network stays still with reduced motion.

## Installed source

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
