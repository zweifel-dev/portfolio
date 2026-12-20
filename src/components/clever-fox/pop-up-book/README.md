# PopUpBook

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/pop-up-book/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { PopUpBook } from './components/clever-fox/pop-up-book/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

Raise hinged paper planes from a folded spread and travel into the next section. Drag right to stand the cutouts up on their folds. Move sideways to change the viewing angle.

Supply a React section as children to replace the sample print. It stays mounted through the transition. Interactive descendants become available when the scene reaches the final page. Set `word` to change the map heading or pop-up lettering.

```jsx
<PopUpBook effect="landscape" depth={70} mode="scroll">
  <MySection />
</PopUpBook>
```

## Variations

Choose a `effect` and set `depth` from 0 to 100 to adjust fold depth.

- **Landscape** (`landscape`) Four paper ridges rise out of a folded trail map.
- **Architecture** (`architecture`) Tower façades stand up in front of a gridded city plan.
- **Storybook** (`storybook`) A castle with pennants opens behind a layered forest.
- **Product** (`product`) The sides of a folded carton swing into position around its label.
- **Typography** (`type`) A row of paper letters rises from the spine in sequence.

## Page layouts

Use `mode="interactive"` to drag the scene or use the progress slider. Use `mode="background"` for ambient movement behind a `foreground` element. Set `--fox-stage-height` on a parent to adjust the frame. In `mode="scroll"`, allow four screens of travel by default. Use `scrollDistance={6}` for a slower reveal. Leave room for sticky positioning and set `--fox-stage-top` for a fixed header. Pass `progress` from 0 to 1 to drive a frame yourself without pinning.

Auto uses HTML in Canvas. Set `rendering="overlay"` to try the simplified HTML fallback. Reduced motion stops ambient movement and steps between static views. The slider still works.

## Installed source

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
