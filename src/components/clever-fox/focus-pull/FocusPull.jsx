import { OpticalStage } from '../_shared/OpticalStage.jsx'
import { OpticalPrint } from '../_shared/OpticalPrint.jsx'
import { places, scenery, titles } from '../_shared/opticalLandscape.js'
import { landscapeCaption } from '../_shared/opticalLight.js'
import { ease, fade } from '../_shared/workSurface.js'
import './FocusPull.css'
function draw(surface, { effect, p, amount, aim }) {
  const { c, W, H, D, layer, show } = surface
  const focus = 4 * (1 - ease(0.04, 0.84, p))
  const pad = Math.max(W * 0.07, 72)
  for (let i = 0; i < 5; i++) {
    const image = layer(
      'plane' + i,
      (g, w, h) => scenery(g, w, h, effect, i),
      W + 2 * pad,
      H + pad,
    )
    const depth = i * 0.25
    const x = (aim[0] - 0.5) * depth * pad * 1.25
    const y = (aim[1] - 0.5) * depth * pad * 0.4
    const delta = Math.abs(i - focus)
    fade(c, 1, () => {
      const blur = amount * Math.max(0, delta - 0.48) * 4.8 * D
      if (blur > 0.35) c.filter = 'blur(' + blur + 'px)'
      const zoom = 1 + depth * 0.065 * p
      show(
        image,
        -pad - x - W * (zoom - 1) * 0.5,
        -pad * 0.5 - y - H * (zoom - 1),
        (W + 2 * pad) * zoom,
        (H + pad) * zoom,
      )
    })
  }
  landscapeCaption(
    surface,
    focus > 2.7 ? 'Near field' : focus > 1 ? 'Middle distance' : 'Infinity',
  )
}
export function FocusPull({
  effect = 'alpine',
  aperture = 70,
  children,
  ...props
}) {
  const index = Math.max(0, places.indexOf(effect))
  return (
    <OpticalStage
      label="Focus"
      scene="focus"
      word={titles[index]}
      initial={0.52}
      amount={aperture}
      {...{ effect, draw }}
      {...props}
    >
      {children ?? <OpticalPrint title={titles[index]} index={index} />}
    </OpticalStage>
  )
}
