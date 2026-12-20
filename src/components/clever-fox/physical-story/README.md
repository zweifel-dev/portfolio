# PhysicalStory

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/physical-story/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { PhysicalStory } from './components/clever-fox/physical-story/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

Chain scenes on a single reversible timeline. Drag right to travel through chapters or open Full page in Scroll mode. Start with `<PhysicalStory sequence="iris" />` for the optical story. PhysicalStory has no playback buttons. Install `story-player` for a user-started presentation.

PhysicalStory drives the progress of each child component from a single sticky frame. It defaults to scroll mode. Use a preset or pass your own mounted components that accept a numeric `progress` from 0 to 1, in reading order. Native sections go inside these components. Set `chapters` to an ordered array of `knit`, `desk`, `seam`, `book`, `press`, `weave`, `lens`, `swarm`, `prism`, `focus` or `gallery` keys to override the preset. One chapter receives focus at a time. The installer includes the ten scene components. Import each by name from the index in its own sibling folder.

```jsx
<PhysicalStory mode="scroll">
  <KnitPage word="NORTH"><MyHero /></KnitPage>
  <PaperDesk effect="architect"><Project /></PaperDesk>
  <ZipperReveal><Collection /></ZipperReveal>
  <PopUpBook effect="type" word="STUDIO"><About /></PopUpBook>
  <PrintingPress effect="foil"><Contact /></PrintingPress>
</PhysicalStory>
```

When each reveal finishes, the page stays live for the last part of the chapter. Editing a form, scrolling away and returning preserves the edit. The preset stories show a chapter counter. Use `showChapters={false}` to hide it or `showChapters` to display it with custom children.

## Variations

Choose a `sequence` and set `blend` from 0 to 100 to adjust chapter overlap.

- **Field journal** (`journal`) Unravel, lift, unzip, unfold and print on one timeline.
- **IRIS** (`iris`) Separate the camera lens, form IRIS from a swarm, split the light, pull focus and enter the gallery.
- **Paper trail** (`paper`) Start at the desk, open the paper landscape and print the cover.
- **Textile story** (`fabric`) Unravel the knit, split the seam and wind the yarn back up.

## Page layouts

Use `mode="interactive"` to drag the scene or use the progress slider. Use `mode="background"` for ambient movement behind a `foreground` element. Set `--fox-stage-height` on a parent to adjust the frame. In `mode="scroll"`, allow four screens of travel per chapter by default. Use `scrollDistance={6}` for a slower reveal. Leave room for sticky positioning and set `--fox-stage-top` for a fixed header. Pass `progress` from 0 to 1 to drive a frame yourself without pinning.

Auto uses HTML in Canvas. Set `rendering="overlay"` to try the simplified HTML fallback. Reduced motion stops ambient movement and steps between static views. The slider still works.

## Installed source

This component shares `exploded-view`, `focus-pull`, `gallery-flight`, `knit-page`, `paper-desk`, `pop-up-book`, `printing-press`, `prism-sweep`, `swarm-field`, `zipper-reveal` with other components in this folder. Keep those sibling folders alongside this one.

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
