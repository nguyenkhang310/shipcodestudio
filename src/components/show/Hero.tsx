import { Link } from "react-router-dom";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { posterLogo } from "@/lib/brand";
import { Lines } from "./Lines";

/** Phones get twice their own pixels, which is as sharp as the 3D logo. */
const SIZES =
  "(max-width: 540px) 64vw, (max-aspect-ratio: 95/100) 95vw, min(62vw, 88svh)";

/**
 * First screen: a picture of the logo and the headline. It is also part of
 * index.html (see `src/opening.tsx`), so it shows before any script has run.
 * The 3D logo later appears in the box of the picture.
 */
export function Hero({ on = true, first = false }) {
  return (
    <section
      className={`show-hero ${on ? "is-on" : ""} ${first ? "is-first" : ""}`}
      aria-label="Giới thiệu ShipCODE"
    >
      <div className="show-logo">
        <picture>
          <source type="image/avif" srcSet={posterLogo.avif} sizes={SIZES} />
          <img
            src={posterLogo.src}
            srcSet={posterLogo.webp}
            sizes={SIZES}
            width={posterLogo.width}
            height={posterLogo.height}
            alt="Logo ShipCODE"
            draggable={false}
            fetchPriority="high"
            decoding="sync"
          />
        </picture>
      </div>
      <div className="show-hero-copy">
        <h1>
          <Lines lines={["Thiết kế & lập trình", "phần mềm"]} />
        </h1>
        <div className="show-hero-side">
          <p>Website, ứng dụng di động, AI và IoT.</p>
          <div className="cta-row">
            <Link className="cta" to="/lien-he">
              Liên hệ tư vấn <ArrowUpRight size={19} />
            </Link>
            <Link className="cta is-line" to="/#du-an">
              Xem dự án <ArrowDown size={18} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
