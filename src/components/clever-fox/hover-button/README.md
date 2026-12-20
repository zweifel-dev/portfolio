# HoverButton

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/hover-button/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { HoverButton } from './components/clever-fox/hover-button/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

Try [MU075 · Interactive Hover Button](https://magicui.design/docs/components/interactive-hover-button) in **Demo** and [TD030 · Learn more hover](https://transitions.dev/transitions/learn-more-hover/) in **Chevron**.

Use a trailing mark to suggest the next step. A dot splits into a tail and a pair of wings as its circular surface widens. An alternative chevron glides forward and draws a shaft behind it. Both gestures reverse from their current position when the pointer leaves or keyboard focus moves away.

## Usage

```jsx
import { HoverButton } from './index.js'

export function ReviewActions({ onAdvance, onDetails, saving }) {
  return (
    <>
      <HoverButton onClick={onAdvance} pending={saving}>
        Next milestone
      </HoverButton>
      <HoverButton onClick={onDetails} indicator="chevron" emphasis="secondary">
        Project details
      </HoverButton>
    </>
  )
}
```

| Prop | Default | Behavior |
| --- | --- | --- |
| `children` | Required | Visible action label. Keep it meaningful without the decorative arrow. |
| `indicator` | `dot` | Start from a `dot` or a `chevron`. |
| `emphasis` | `primary` | The primary face uses a midnight finish. Other options are `secondary`, `quiet` and `danger`. |
| `size` | `md` | Choose `sm`, `md` or `lg`. The indicator scales with the label. |
| `type` | `button` | Set `submit` or `reset` for native form actions. |
| `pending` | `false` | Show the Button progress ring while preserving size, focus and accessible name. |
| `disabled` | `false` | Disable the native button and skip it in tab order. |

The ref, class name, events, styles and native attributes reach the underlying Button. Use a text label with this control. For a single icon use Button with `iconOnly` and an accessible name. Supply `--fox-hover-light` and `--fox-hover-ink` together to customize the indicator surface and glyph.

## Interaction and review

Hover or Tab to preview the arrow. Click, tap or press Enter or Space to activate. Touch needs only one tap. The action fires without waiting for motion. Pending and aria-disabled actions remain focusable and suppress activation.

The indicator reserves its full width at rest so the label and neighboring controls stay in place. It mirrors under right-to-left text direction. Reduced motion switches the geometry immediately. Forced colors preserve the glyph, border and focus outline. No animation timers, browser measurements or external icons are required.

In **Demo**, advance through four milestones. In **Chevron**, open the project details with the keyboard. **States** shows unavailable actions and **Comparison** offers independent plain and enhanced milestone controls.

## Installed source

This component shares `button` with other components in this folder. Keep those sibling folders alongside this one.

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
