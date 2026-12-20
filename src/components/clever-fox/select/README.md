# Select

## Run in your app

The example also uses `lucide-react`.

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/select/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { Select } from './components/clever-fox/select/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

Choose one item from a native dropdown. In browsers that support customizable select, a check mark and a tinted row identify the current choice while an outline shows the keyboard destination. That distinction matters when you are comparing several nearby options and want to return to the original choice.

## Usage

Supply unique string values and a visible label.

```jsx
import { Select } from './index.js'

export function Permissions() {
  return (
    <Select
      label="Workspace role"
      name="role"
      required
      placeholder="Choose a role"
      options={[
        { value: 'editor', label: 'Editor' },
        { value: 'owner', label: 'Owner', disabled: true },
      ]}
    />
  )
}
```

| Prop | Behavior |
| --- | --- |
| `label` | Visible field label. Supply `aria-label` or `aria-labelledby` if another element supplies the name. |
| `variant` | Use `glide` for the moving highlight shown in Demo. Defaults to `native`. |
| `options` | Strings or objects with `value`, `label` and optional `disabled`. |
| `children` | Native `option` or `optgroup` elements for grouped lists. These take precedence over `options`. |
| `placeholder` | A disabled first option with an empty value. Reserve the empty string for this prompt. A required field remains invalid until a choice is made. |
| `value`, `defaultValue` | Use one controlled value or an initial selection. With neither supplied, the browser starts at the prompt or first enabled option. |
| `onChange` | Receives the React change event. Read `event.currentTarget.value` and update controlled state in this handler. |
| `description`, `error` | Linked help and polite error feedback. An error sets `aria-invalid`. The form owns custom validation. |

The component forwards the ref, class name, name, form association, disabled state and other native attributes to a single-select dropdown. A form reset restores the initial uncontrolled choice. For controlled use, set the desired value in the form's `onReset` handler. The component keeps the latest controlled value if there is no handler.

## Interaction and review

In **Demo**, move the highlight over the roles, then change the workspace role and watch the permission list update. Use **Comparison** to try the same list in two controls. Tab to the field and type “v” to reach Viewer. Open the menu, move with the arrows and cancel with Escape. Try again and commit with Enter. The platform handles keyboard shortcuts, typeahead timing, touch selection and dismissal.

Browsers supporting `appearance: base-select` use the themed popup. Its height is limited by the available space beside the field, with scrollable rows and wrapping text. Other browsers retain the system picker. The field shares SmartField's theme tokens. Reduced motion removes the arrow transition.

Check **Controlled** with a required prompt and **States** with grouped, long and disabled choices. Try a narrow viewport, move the trigger close to either edge and check that reopening the menu brings the selected row into view.

## Glide Select

[RB154 · Glide Select](https://reactbits.dev/micro/glide-select) adds a moving highlight to the same native select. The popup unfolds from the trigger corner. A narrow marker reaches the active row first. The tinted surface follows and settles around the row, including wrapped labels. Moving back interrupts the transition at its current position. The check mark stays on the committed value until the next selection.

```jsx
<Select
  variant="glide"
  label="Destination"
  name="destination"
  options={['Oslo', 'Lisbon', 'Kyoto', 'Cairo']}
  defaultValue="Kyoto"
/>
```

Omit `variant` for the original picker. Both variants share the native option, event, ref, validation and form API. The example uses strings, and disabled options and option groups also work.

In **Glide**, open Destination, press End and reverse with Home. Move the pointer up and down without clicking, then press Escape to keep the previous choice. Reopen near the bottom of the viewport to see the popup flip above the trigger. In **GlideComparison**, compare the two treatments.

The enhancement requires browser support for customizable selects and the native picker pseudo-element. Other browsers keep the platform picker. Native popup placement keeps the menu in the top layer above clipped containers. Reduced motion removes travel and expansion. Forced colors uses the native check and a system highlight outline.

## Installed source

Keep the shared tokens in `../_shared/tokens.css`. The component and example together need lucide-react.
