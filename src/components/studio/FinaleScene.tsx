import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll } from "framer-motion";
import { ArrowUpRight, Phone } from "lucide-react";
import { Heading } from "@/components/show/Heading";
import { LogoLayers } from "@/components/show/LogoLayers";
import { useTilt } from "@/components/show/useTilt";
import { contactInfo } from "@/lib/contact";
import { useSceneMotion, useScrub } from "./scene";

/** The logo comes back, next to the ways to get in touch. */
export function FinaleScene({ id }: { id: string }) {
  const target = useRef<HTMLElement>(null);
  const logo = useRef<HTMLDivElement>(null);
  const live = useSceneMotion();
  // Below 1000px the text sits under the logo, which then has less room to move.
  const beside = useSceneMotion(1001);
  useTilt(logo, 16);
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start end", "end end"],
  });
  const y = useScrub(scrollYProgress, [0, 1], [beside ? 260 : 36, 0]);
  const scale = useScrub(scrollYProgress, [0, 1], [0.72, 1]);
  const rotateY = useScrub(scrollYProgress, [0, 1], [38, 0]);
  return (
    <section ref={target} id={id} className="finale">
      <motion.div
        className="finale-logo"
        style={live ? { y, scale, rotateY } : undefined}
      >
        <div ref={logo}>
          <LogoLayers />
        </div>
      </motion.div>
      <div className="finale-copy">
        <Heading lines={["Liên hệ", "làm dự án"]}>
          <p>Tư vấn phạm vi, công nghệ và chi phí thực hiện.</p>
        </Heading>
        <div className="cta-row">
          <Link className="cta" to="/lien-he">
            Gửi yêu cầu <ArrowUpRight size={19} />
          </Link>
          <a className="cta is-line" href={`tel:${contactInfo.phoneRaw}`}>
            <Phone size={18} /> Gọi hoặc nhắn Zalo {contactInfo.phoneDisplay}
          </a>
        </div>
      </div>
    </section>
  );
}
