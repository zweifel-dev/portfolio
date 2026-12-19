import type { MethodSlug } from "@/lib/guides";

// Ink, distant ridge, sky, sunlight. The same print follows a guide into the reader.
const prints = {
  "": ["#102942", "#30667a", "#8acbbb", "#ffbc52"],
  foundation: ["#183447", "#326574", "#efaa70", "#fff0ab"],
  "stage-contract": ["#47273b", "#ad5748", "#eb9854", "#ffe492"],
  prove: ["#182740", "#45507b", "#d28a85", "#ffce68"],
  lifecycle: ["#102d3e", "#257376", "#89c5ac", "#ffd074"],
  controls: ["#1a213c", "#394978", "#809aca", "#f7bf7d"],
  measurement: ["#092a35", "#146068", "#53aba6", "#ffb844"],
};

function Subject({ slug }: { slug: MethodSlug }) {
  const [ink] = prints[slug];
  switch (slug) {
    case "":
      return <>
        <circle r="61" /><circle r="52" strokeDasharray="1 6.43" strokeWidth="6"/>
        <path d="M-45 0H45M0-45V45" strokeWidth="1"/>
        <path d="M23-42L13 7-23 42-13-7Z" fill="currentColor"/>
        <path d="M-13-7L23-42 0 0Z" fill={ink} stroke="none"/>
        <circle r="5"/>
      </>;
    case "foundation":
      return <>{[30,0,-30].map(y=><g key={y} transform={`translate(0 ${y})`}>
        <path d="M-64 0L0-25 64 0V11L0 37-64 11Z"/>
        <path d="M-64 0L0 26 64 0M0 26V37M-32-12L32 13M-32 13L32-12" fill="none" strokeWidth="2"/>
        <path d="M0 27L64 1V11L0 37Z" fill="currentColor"/>
      </g>)}</>;
    case "stage-contract":
      return <g transform="rotate(12)">
        <path d="M-51-50H15L41-26V57H-51ZM15-50V-26H41"/>
        <path d="M-35-19H4M-35-4H19M-35 11H-9M-35 38H-23" strokeWidth="4"/>
        <path d="M-9 44L-4 18 50-48 66-35 12 31ZM-4 18L12 31M42-38L57-26"/>
        <path d="M-4 18L12 31-9 44Z" fill="currentColor"/>
      </g>;
    case "prove":
      return <>
        <path d="M16 19L62 57 73 44 24 6Z"/>
        <circle cx="-13" cy="-9" r="48"/><circle cx="-13" cy="-9" r="39" strokeWidth="1.5"/>
        <path d="M-35-8L-19 7 10-23" fill="none" strokeWidth="7"/>
      </>;
    case "lifecycle":
      return <>
        <path d="M-118 27H118V35H-118ZM-62 59V-43H-52V59M52 59V-43H62V59"/>
        <path d="M-118 26Q-78 11-57-44Q0 65 57-44Q78 11 118 26M-36-12V27M-18 5V27M0 11V27M18 5V27M36-12V27" fill="none"/>
      </>;
    case "controls":
      return <>
        <path d="M-34 0V-22A34 34 0 0 1 34-22V0H20V-22A20 20 0 0 0-20-22V0Z"/>
        <rect x="-47" y="-9" width="94" height="66" rx="9"/>
        <path d="M-4 25a10 10 0 1 1 8 0l3 14H-7Z" fill="currentColor"/>
        <path d="M-36 5H-26M26 43H36" />
      </>;
    case "measurement":
      return <>
        <path d="M-78 52H78M-78 37h8m-8-15h8m-8-15h8m-8-15h8m-8-15h8m-8-15h8" strokeWidth="2"/>
        <path d="M-57 51V26H-37V51M-25 51V-6H-5V51M7 51V10H27V51M39 51V-28H59V51"/>
        <path d="M-47 10L-15-22 17-6 49-46" fill="none" strokeWidth="4"/>
        {[-47,-15,17,49].map((x,i)=><circle key={x} cx={x} cy={[10,-22,-6,-46][i]} r="5" fill="currentColor"/>)}
      </>;
  }
}

export default function GuideArt({ slug }: { slug: MethodSlug }) {
  const [ink, ridge, sky, light] = prints[slug];
  const mirror = ["foundation", "prove", "controls"].includes(slug);
  return (
    <svg className="guide-art" data-guide={slug || "intro"} viewBox="0 0 480 176" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g transform={mirror ? "translate(480) scale(-1 1)" : undefined}>
        <path fill={sky} d="M0 0H480V176H0Z"/>
        <circle fill={light} cx="137" cy="68" r="44"/>
        <path stroke={light} strokeWidth="2" fill="none" d="M0 39H113M42 46H169M74 53H186M285 37H416M335 30H445M373 23H479M32 74H212"/>
        <path fill={ridge} d="M0 20L30 58 44 44 55 51 82 20 116 63 130 56 186 95 269 43 289 61 339 27 399 92 449 33 480 58V176H0Z"/>
        <path fill={light} d="M82 20L116 63 88 42 95 57 71 39 55 51ZM339 27L379 71 347 47 350 58 330 40 312 46Z"/>
        <path fill={ink} d="M0 31L48 81 62 73 119 111 197 86 298 116 340 87 365 96 417 48 426 51 480 11V176H0Z"/>
        <path fill={ridge} d="M94 176L188 127 285 131 395 176ZM0 61L69 116 31 97 76 144 0 106ZM480 41L397 113 443 84 384 147 480 97Z"/>
        <path fill={sky} d="M264 132Q189 137 240 143T229 159L187 176H254Q305 153 255 147T264 132"/>
        <path fill={ink} d="M0 125L179 165 196 176H0ZM480 118L326 156 289 176H480Z"/>
        <path fill="none" stroke={sky} strokeWidth="1.2" d="M0 136L146 162M0 142L106 163M0 149L74 164M480 130L337 161M480 136L387 159M480 143L409 161"/>
        <path fill={ink} d="M13 134L36 98H25L39 79H32L47 52 62 79H55L69 98H58L81 134ZM396 154L419 120H408L424 96H415L430 70 445 96H438L452 120H441L464 154Z"/>
      </g>
      <g className="guide-subject" color={light} stroke="currentColor" strokeWidth="3" fill={ink} strokeLinejoin="round" transform="translate(240 85)">
        <Subject slug={slug} />
      </g>
    </svg>
  );
}
