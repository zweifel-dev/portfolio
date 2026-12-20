# SegmentedControl

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/segmented-control/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { SegmentedControl } from './components/clever-fox/segmented-control/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

Choose a single value from a short list of equally important options. All choices are native radios. The raised surface moves to the checked radio and the hit targets stay still. For a set of linked panels use a tab list.

[UP020 · Segmented control](https://uipeak.github.io/ui/index.html#segmented-control)

## Usage

```jsx
import { SegmentedControl } from './index.js'

function Dashboard() {
  return (
    <form>
      <SegmentedControl
        label="View"
        name="layout"
        defaultValue="grid"
        options={[
          { value: 'grid', label: 'Grid' },
          { value: 'map', label: 'Map', disabled: true },
          { value: 'list', label: 'List' },
        ]}
      />
      <button type="reset">Reset layout</button>
    </form>
  )
}
```

Use the host application's React and React DOM. No motion or icon dependency is required.

## API

| Prop | Behavior |
| --- | --- |
| `rubber` | Stretch a single marker between choices and compress it on arrival. Defaults to false and takes precedence over `directional`. |
| `directional` | Enable an inset plate that enters the active segment from the previous choice. Defaults to false. |
| `options` | Use strings or objects with a unique string or number `value`, text `label` and optional `disabled`. Form values serialize as strings. An empty array renders nothing. |
| `label` | Accessible group name. Alternatively use `aria-label` or `aria-labelledby`. |
| `value` | Supplying a value makes selection controlled. Pass `null` to show no selection. A missing controlled match also shows no selection. |
| `defaultValue` | Initial and reset value for uncontrolled use. Defaults to the first enabled choice. Pass `null` to start empty. |
| `onChange` | Called with `(nextValue, event)` when a user selects another radio. Commit the next value in the parent for controlled use. |
| `name` | Shared radio name. Provide a unique name per form field. An omitted name generates an isolated group ID. |
| `form` | Optional ID of an associated form, including one outside the component. |
| `disabled`, `required` | Native constraints apply to each radio. Disabled selections are excluded from form data. |

The ref and remaining DOM attributes apply to the group. Form reset restores the uncontrolled default without emitting a change. Controlled values follow their parent. Use the parent form's reset handler to change a controlled value.

## Interaction and review

Tab into the group and use the arrow keys to move between enabled values. Space selects a focused radio. Click or tap anywhere in a segment. The accent mark follows the selection, and the focus outline stays on the keyboard target. The track fills its allocated width and can shrink inside a flex row. Long labels wrap. In exceptionally tight spaces the track scrolls horizontally so targets stay usable.

The shared surface uses the Fox theme, radius, shadow and motion tokens. Scope light, dark or contrast colors with `data-fox-theme`. The marker starts at the right in RTL layouts. In forced colors its border shows selection, and reduced motion disables travel.

In **Comparison**, switch from the weekly traffic report to the monthly and daily views. Page views update immediately as the plate slides into the selected segment. Press and hold to see the marker widen, then reverse direction while the bars are settling. The **Resettable** story includes an unavailable view and a form reset.

In **Directional**, choose Month in both rows. The second row uses right-to-left layout, so the leading highlight comes from the opposite edge. Choose Day before the plate settles to interrupt the sweep. Focus and the accent marker follow the native choice immediately. Reduced motion skips the slide. [AC006 · Direction Aware Selection](https://ui.aceternity.com/interactions/direction-aware-selection).

In **Rubber**, tap Tele, then return to Wide while the band is stretched. The marker picks up from its current location, width and height. The radio value and keyboard focus move immediately. Reduced motion and forced colors skip deformation. [RB166 · Rubber Segment](https://reactbits.dev/micro/rubber-segment).

## Installed source

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
