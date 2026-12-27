import type { ReactNode } from "react";

/** Time, signal, Wi-Fi and battery, drawn on the 402 x 59 pt iOS grid. */
function StatusBar() {
  return (
    <svg className="ios-status" viewBox="0 0 402 59" fill="currentColor">
      <text x="71" y="39" textAnchor="middle" fontSize="17" fontWeight="600">
        9:41
      </text>
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={301 + i * 4.8}
          y={34 - i * 2.7}
          width="3.2"
          height={4 + i * 2.7}
          rx="0.9"
        />
      ))}
      <path d="M334.6 38.3 332.05 35.75A3.6 3.6 0 0 1 337.15 35.75Z" />
      <g fill="none" stroke="currentColor" strokeWidth="2.8">
        <path d="M330 33.7a6.5 6.5 0 0 1 9.2 0" />
        <path d="M327 30.7a10.8 10.8 0 0 1 15.2 0" />
      </g>
      <g opacity="0.4">
        <rect
          x="348.5"
          y="26.5"
          width="24"
          height="12"
          rx="3.8"
          fill="none"
          stroke="currentColor"
        />
        <rect x="374" y="30.6" width="1.4" height="4" rx="0.7" />
      </g>
      <rect x="350.5" y="28.5" width="20" height="8" rx="2.2" />
    </svg>
  );
}

/**
 * iPhone seen from the front, with the proportions of the 3D one in
 * `show/devices.ts`. Sizes inside use `--pt`, one iOS point.
 */
export function IPhone({ children }: { children: ReactNode }) {
  return (
    <div className="iphone">
      <i className="iphone-key is-action" />
      <i className="iphone-key is-up" />
      <i className="iphone-key is-down" />
      <i className="iphone-key is-power" />
      <div className="iphone-screen">
        {children}
        <div className="ios-chrome" aria-hidden="true">
          <StatusBar />
          <i className="ios-island" />
          <i className="ios-home" />
        </div>
      </div>
    </div>
  );
}
