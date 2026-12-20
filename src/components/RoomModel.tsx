// The dimensions follow the kitchen and laundry in the Vulpen example.
export default function RoomModel({ lazy = false }: { lazy?: boolean }) {
  return (
    <div className="room-model">
      <img loading={lazy ? "lazy" : "eager"} src="/brand/kitchen.webp" alt="Vulpen Design’s 3D kitchen and laundry" width="1200" height="750" />
      <svg aria-hidden="true" viewBox="190 130 760 560" fill="none" stroke="currentColor" strokeWidth="1.7">
        <path strokeDasharray="4 5" opacity=".65" d="M270 265V170M465 196V116M876 278V166M825 452L899 476M737 619L801 648M324 444L286 496M559 549L519 606M570 553L530 610M738 618L700 679" />
        <path className="model-lines" pathLength="1" d="M270 201L465 139L876 205M303 476L539 580M550 585L713 657M876 468L785 640" />
        <path d="M265 197l10 8M460 134l10 10M871 210l10-10M296 478l14-4M534 582l10-4M545 587l10-4M706 659l14-4M869 470l14-4M778 642l14-4" />
        <g stroke="none" fill="currentColor" fontSize="24" textAnchor="middle">
          <text transform="translate(412 553) rotate(24)">12′</text>
          <text transform="translate(618 644) rotate(24)">6′</text>
          <text transform="translate(859 571) rotate(-62)">10′ 6″</text>
        </g>
      </svg>
    </div>
  );
}
