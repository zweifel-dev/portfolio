import { FluxLines } from "@/components/clever-fox/flux-lines";
import { OrbitField } from "@/components/clever-fox/orbit-field";
import { company } from "@/lib/company";

const rings = [
  { icons: [null], speed: 22, direction: 1 },
  { icons: [null], speed: 16, direction: -1 },
];

export default function StudioEmblem() {
  const { emblem } = company.logo;
  return (
    <div className="studio-emblem">
      <FluxLines className="studio-flux" aria-hidden="true" interactive={false} speed={.18} />
      <OrbitField rings={rings} label="Zweifel Tech’s nine-tailed fox with two orbiting lights">
        <img {...{ fetchpriority: "high" }} src={emblem.src640} srcSet={`${emblem.src320} 320w, ${emblem.src640} 640w`}
          sizes="(max-width: 680px) 30vw, 220px" width="640" height="616" alt="" />
      </OrbitField>
    </div>
  );
}
