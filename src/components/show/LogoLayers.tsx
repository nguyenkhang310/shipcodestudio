import type { CSSProperties } from "react";
import { artwork } from "./artwork";

/** The original artwork, cut into four pictures of the same size. */
const LAYERS = [
  { name: "back", ...artwork.back, depth: -44 },
  { name: "ship", ...artwork.ship, depth: -12 },
  { name: "plate", ...artwork.plate, depth: 14 },
  { name: "face", ...artwork.face, depth: 26 },
];

/**
 * The logo as stacked layers in CSS 3D. Tilt it by setting --rx and --ry on a parent.
 */
export function LogoLayers({ className = "" }: { className?: string }) {
  return (
    <div className={`logo-layers ${className}`} role="img" aria-label="Logo ShipCODE">
      <div>
        {LAYERS.map(({ name, large, small, depth }) => (
          <img
            key={name}
            src={small}
            srcSet={`${small} 836w, ${large} 1254w`}
            sizes="(max-width: 1000px) 62vw, 50vw"
            loading="lazy"
            decoding="async"
            width={1254}
            height={972}
            alt=""
            draggable={false}
            style={{ "--z": depth } as CSSProperties}
          />
        ))}
      </div>
    </div>
  );
}
