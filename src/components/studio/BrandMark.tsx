import { brandLogo } from "@/lib/brand";

export function BrandMark({
  size = 40,
  priority = false,
  decorative = false,
}: {
  size?: number;
  priority?: boolean;
  decorative?: boolean;
}) {
  return (
    <img
      src={brandLogo.src}
      srcSet={brandLogo.srcSet}
      sizes={`${size}px`}
      width={size}
      height={size}
      alt={decorative ? "" : "Logo ShipCODE"}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      // Drawn together with the page, or it would blink when React takes over.
      decoding={priority ? "sync" : "async"}
    />
  );
}
