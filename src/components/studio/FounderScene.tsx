import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Github } from "lucide-react";
import { founder, founderAwards, founderCertificates } from "@/lib/studio";
import { Reveal } from "./Motion";
import { useSceneMotion, useScrub } from "./scene";

/** Light comes up on the portrait while the name closes in, like a film poster. */
export function FounderScene() {
  const pinned = useSceneMotion();
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress: arriving } = useScroll({
    target: track,
    offset: ["start end", "start start"],
  });
  const { scrollYProgress: leaving } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });
  const first = useTransform([arriving, leaving], ([a, l]: number[]) =>
    `${(a - 1) * 60 - l * 3}%`,
  );
  const second = useTransform([arriving, leaving], ([a, l]: number[]) =>
    `${(1 - a) * 60 + l * 3}%`,
  );
  const scale = useTransform([arriving, leaving], ([a, l]: number[]) =>
    1.28 - a * 0.2 - l * 0.08,
  );
  const light = useScrub(arriving, [0.45, 1], [0, 1]);
  const beam = useTransform([arriving, leaving], ([a, l]: number[]) =>
    (1 - a) * -26 + l * 9,
  );
  return (
    <>
      <div
        ref={track}
        className={pinned ? "cine-founder-track" : "cine-founder-still"}
      >
        <div className="cine-founder-stage">
          <motion.div
            className="cine-portrait"
            style={pinned ? { opacity: light } : undefined}
          >
            <motion.img
              src={founder.avatar}
              alt="Nguyên Khang, Founder ShipCODE"
              width={460}
              height={460}
              loading="lazy"
              style={pinned ? { scale } : undefined}
            />
          </motion.div>
          {pinned && (
            <motion.div
              className="cine-spotlight"
              style={{ opacity: light, rotate: beam }}
            />
          )}
          <h2>
            <motion.span style={pinned ? { x: first } : undefined}>
              Nguyên
            </motion.span>{" "}
            <motion.span style={pinned ? { x: second } : undefined}>
              Khang
            </motion.span>
          </h2>
          <p>{founder.role}</p>
        </div>
      </div>
      <div className="cine-container cine-founder-details">
        <Reveal className="cine-founder-about">
          <p className="cine-lead">
            Sinh viên ngành Kỹ thuật dữ liệu tại Trường Đại học Công nghệ Kỹ
            thuật TP. Hồ Chí Minh (HCMUTE), khóa 2024–2028.
          </p>
          <p>
            Làm sản phẩm web, di động và AI. Kinh nghiệm dự án gồm truy hồi và
            xếp hạng lại văn bản, tinh chỉnh và đánh giá mô hình, tích hợp mô
            hình ngôn ngữ lớn.
          </p>
          <h3>Chứng chỉ AWS Academy Graduate 2026</h3>
          <ul>
            {founderCertificates.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
          <a
            className="cine-button is-quiet"
            href={founder.github}
            target="_blank"
            rel="noreferrer"
          >
            <Github size={18} /> nguyenkhang310 <ArrowUpRight size={16} />
          </a>
        </Reveal>
        <ul className="cine-awards" aria-label="Giải thưởng và cuộc thi">
          {founderAwards.map((award) => (
            <li key={award.title}>
              <Reveal className="cine-award">
                <strong>{award.rank}</strong>
                <div>
                  <h3>
                    {award.href ? (
                      <a href={award.href} target="_blank" rel="noreferrer">
                        {award.title} <ArrowUpRight size={18} />
                      </a>
                    ) : (
                      award.title
                    )}
                  </h3>
                  <p>{award.detail}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
