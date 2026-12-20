# PaperDesk

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/paper-desk/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { PaperDesk } from './components/clever-fox/paper-desk/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

Lift a live document from a desk of loose papers, photographs, clips and notes. Let the selected sheet fill the viewport. Drag right to lift the postcard out of the stack. Scrub back to return it to the desk.

Supply a React section as children to replace the sample print. It stays mounted through the transition. Interactive descendants become available when the scene reaches the final page. The postcard uses the actual HTML of that section. Set `word` to change the portfolio heading.

```jsx
<PaperDesk effect="portfolio" lift={70} mode="scroll">
  <MySection />
</PaperDesk>
```

## Variations

Choose a `effect` and set `lift` from 0 to 100 to adjust paper lift.

- **Portfolio** (`portfolio`) A clipped postcard lifts out of the stack and fills the page.
- **Investigation** (`investigation`) Red threads and pinned evidence pull apart around the selected print.
- **Architect** (`architect`) A layer of tracing paper slides off a dimensioned blueprint.
- **Scrapbook** (`scrapbook`) Peel strips of tape from an instant print above a page of keepsakes.
- **Office** (`office`) A file cover opens over an invoice and a sheet of figures.

## Page layouts

Use `mode="interactive"` to drag the scene or use the progress slider. Use `mode="background"` for ambient movement behind a `foreground` element. Set `--fox-stage-height` on a parent to adjust the frame. In `mode="scroll"`, allow four screens of travel by default. Use `scrollDistance={6}` for a slower reveal. Leave room for sticky positioning and set `--fox-stage-top` for a fixed header. Pass `progress` from 0 to 1 to drive a frame yourself without pinning.

Auto uses HTML in Canvas. Set `rendering="overlay"` to try the simplified HTML fallback. Reduced motion stops ambient movement and steps between static views. The slider still works.

## Installed source

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
