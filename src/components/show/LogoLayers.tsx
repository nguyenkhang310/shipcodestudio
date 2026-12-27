import type { CSSProperties } from "react";
import back from "@/assets/logo/back.webp";
import face from "@/assets/logo/face.webp";
import plate from "@/assets/logo/plate.webp";
import ship from "@/assets/logo/ship.webp";

/** The original artwork, cut into four pictures of the same size. */
const LAYERS = [
  { name: "back", src: back, depth: -44 },
  { name: "ship", src: ship, depth: -12 },
  { name: "plate", src: plate, depth: 14 },
  { name: "face", src: face, depth: 26 },
];

/**
 * The logo as stacked layers in CSS 3D. Used where the full 3D stage does not
 * run. Tilt it by setting --rx and --ry on a parent.
 */
export function LogoLayers({ className = "" }: { className?: string }) {
  return (
    <div className={`logo-layers ${className}`} role="img" aria-label="Logo ShipCODE">
      <div>
        {LAYERS.map(({ name, src, depth }) => (
          <img
            key={name}
            src={src}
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
