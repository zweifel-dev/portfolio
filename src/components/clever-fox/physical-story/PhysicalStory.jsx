import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useRef,
} from 'react'
import { PhysicalStage, fraction } from '../_shared/PhysicalStage.jsx'
import { KnitPage } from '../knit-page/index.js'
import { PaperDesk } from '../paper-desk/index.js'
import { ZipperReveal } from '../zipper-reveal/index.js'
import { PopUpBook } from '../pop-up-book/index.js'
import { PrintingPress } from '../printing-press/index.js'
import { ExplodedView } from '../exploded-view/index.js'
import { SwarmField } from '../swarm-field/index.js'
import { PrismSweep } from '../prism-sweep/index.js'
import { FocusPull } from '../focus-pull/index.js'
import { GalleryFlight } from '../gallery-flight/index.js'
import './PhysicalStory.css'
import { presets } from './sequences.js'

const scenes = {
  lens: <ExplodedView />,
  swarm: <SwarmField />,
  prism: <PrismSweep />,
  focus: <FocusPull />,
  gallery: <GalleryFlight />,
  knit: <KnitPage />,
  desk: <PaperDesk />,
  seam: <ZipperReveal />,
  book: <PopUpBook />,
  press: <PrintingPress />,
  weave: <KnitPage effect="knit" />,
}

function Chapter({
  node,
  active,
  visible,
  alpha,
  progress,
  viewpoint,
  rendering,
  motion,
}) {
  const ref = useRef(null)
  useEffect(() => {
    ref.current.inert = !active
  }, [active])
  return (
    <div
      ref={ref}
      className="fox-story-chapter"
      data-active={active}
      hidden={!visible}
      aria-hidden={!active}
      style={{ opacity: alpha }}
    >
      {cloneElement(node, {
        progress,
        ...(viewpoint && { viewpoint }),
        mode: 'interactive',
        inline: true,
        motion,
        rendering: visible ? (rendering ?? node.props.rendering) : 'overlay',
      })}
    </div>
  )
}

// One pinned frame owns the scroll distance. During a handoff the outgoing
// chapter holds its final frame as the incoming chapter fades up over it.
function Timeline({
  pages,
  aim,
  p,
  blend,
  rendering,
  motion,
  quiet,
  pinned,
  showChapters,
}) {
  const count = pages.length
  const clock = p * count
  const current = Math.min(count - 1, Math.floor(clock))
  const overlap = quiet ? 0 : fraction(blend / 100) * 0.5
  const phase = clock - current
  const fade = overlap && current > 0 ? fraction(phase / overlap) : 1
  const alpha = fade * fade * (3 - 2 * fade)
  const active = alpha < 0.5 ? current - 1 : current
  return (
    <div className="fox-story" data-chapter={active + 1}>
      {pages.map((node, index) => {
        const visible =
          index === current || (index === current - 1 && alpha < 1)
        const delay = index > 0 ? overlap : 0
        // Give the live page room to receive focus before the next handoff.
        // Reduced-motion scrolling steps directly between readable pages.
        const raw = (clock - index - delay) / (1 - delay)
        const progress = quiet && pinned ? 1 : fraction(raw / 0.85)
        return (
          <Chapter
            key={node.key ?? index}
            node={node}
            active={active === index}
            visible={visible}
            alpha={index === current ? alpha : 1}
            progress={progress}
            viewpoint={visible ? aim : undefined}
            rendering={rendering}
            motion={motion}
          />
        )
      })}
      {showChapters && count > 1 && (
        <div className="fox-story-index" aria-live="polite" aria-atomic="true">
          <span className="fox-story-count">
            Chapter {active + 1} / {count}
          </span>
          {count <= 8 &&
            pages.map((node, i) => (
              <i key={i} aria-hidden="true" data-current={i === active} />
            ))}
        </div>
      )}
    </div>
  )
}

export function PhysicalStory({
  children,
  sequence = 'journal',
  chapters,
  blend = 40,
  rendering,
  motion = true,
  mode = 'scroll',
  showChapters = children == null,
  ...props
}) {
  const pages =
    children == null
      ? (chapters ?? presets[sequence] ?? presets.journal).map(
          (key, i, order) => {
            if (!Object.hasOwn(scenes, key))
              throw new Error('Unknown story chapter ' + key)
            const continuity =
              (key === 'lens' && order[i + 1] === 'swarm') ||
              (key === 'focus' && order[i + 1] === 'gallery')
            return cloneElement(scenes[key], {
              key: key + '-' + i,
              ...(continuity && { continuity: true }),
              ...(key === 'gallery' &&
                order[i - 1] === 'focus' && { fromLandscape: true }),
            })
          },
        )
      : Children.toArray(children)
  if (!pages.length || !pages.every(isValidElement))
    throw new Error('PhysicalStory requires one or more scene components.')
  return (
    <PhysicalStage
      label="Story"
      mode={mode}
      motion={motion}
      scrub="right"
      steer={pages.some((node) =>
        presets.iris.some((key) => scenes[key].type === node.type),
      )}
      initial={0.08}
      {...props}
      steps={pages.length}
    >
      {(p, aim, quiet) => (
        <Timeline
          {...{ pages, aim, p, blend, rendering, motion, quiet, showChapters }}
          pinned={
            mode === 'scroll' &&
            !props.inline &&
            !Number.isFinite(props.progress)
          }
        />
      )}
    </PhysicalStage>
  )
}
