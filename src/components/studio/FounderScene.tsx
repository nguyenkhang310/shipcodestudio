import { useRef, useState, type CSSProperties } from "react";
import { motion, useInView, useScroll } from "framer-motion";
import { ArrowUpRight, ChevronDown, Github, Linkedin } from "lucide-react";
import { Heading } from "@/components/show/Heading";
import { useTilt } from "@/components/show/useTilt";
import {
  awards,
  certificates,
  cvProjects,
  profile,
  skills,
  type CvProject,
  type Measure,
} from "@/lib/cv";
import { Deck } from "./Deck";
import { useSceneMotion, useScrub } from "./scene";

/** The Founder's CV: who, awards, project work with results, skills. */
export function FounderScene() {
  return (
    <>
      <Portrait />
      <Podium />
      <Work />
      <Skills />
    </>
  );
}

function Portrait() {
  const target = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const live = useSceneMotion();
  useTilt(card, 16);
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start end", "end start"],
  });
  const turn = useScrub(scrollYProgress, [0.05, 0.42, 1], [-64, 0, 14]);
  const lift = useScrub(scrollYProgress, [0.05, 0.42, 1], [150, 0, -70]);
  return (
    <div ref={target} className="cv-top">
      <div className="cv-panel" aria-hidden="true" />
      <div className="cv-who">
        <Heading lines={profile.name}>
          <p className="is-long">{profile.intro}</p>
          <p className="is-brief">{profile.brief}</p>
        </Heading>
        <dl>
          {profile.education.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
        <div className="cta-row">
          <a
            className="cta"
            href={profile.github}
            target="_blank"
            rel="noreferrer"
          >
            <Github size={19} /> GitHub <ArrowUpRight size={17} />
          </a>
          <a
            className="cta is-line"
            href={profile.linkedin}
            target="_blank"
            rel="noreferrer"
          >
            <Linkedin size={19} /> LinkedIn <ArrowUpRight size={17} />
          </a>
        </div>
      </div>
      <motion.div
        className="cv-photo"
        style={live ? { rotateY: turn, y: lift } : undefined}
      >
        <div ref={card}>
          <i />
          <i />
          <img
            src={profile.portrait}
            alt="Nguyên Khang, Founder ShipCODE"
            width={460}
            height={460}
            loading="lazy"
          />
        </div>
      </motion.div>
    </div>
  );
}

function Podium() {
  const stage = useRef<HTMLDivElement>(null);
  const seen = useInView(stage, { once: true, amount: 0.45 });
  const ranked = awards.filter((award) => award.height);
  // Second place stands left of first, as on a real podium.
  const order = [ranked[1], ranked[0], ...ranked.slice(2)];
  return (
    <div className="cv-awards">
      <div className="cv-awards-copy">
        <Heading lines={["Giải thưởng", "năm 2026"]} />
        <ul>
          {awards.map((award) => (
            <li key={award.title}>
              <b>{award.rank}</b>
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
            </li>
          ))}
        </ul>
      </div>
      <div
        ref={stage}
        className={`podium ${seen ? "is-on" : ""}`}
        aria-hidden="true"
      >
        <div>
          {order.map((award, index) => (
            <div
              key={award.title}
              className="cube"
              data-rank={award.rank}
              style={
                {
                  "--h": award.height,
                  "--d": `${index * 0.09}s`,
                } as CSSProperties
              }
            >
              <i />
              <i />
              <strong>{award.rank}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Bar({ measure }: { measure: Measure }) {
  const target = useRef<HTMLDivElement>(null);
  const seen = useInView(target, { once: true, amount: 0.6 });
  const { before, share, value, label } = measure;
  return (
    <div ref={target} className={`measure ${seen ? "is-on" : ""}`}>
      <p>{label}</p>
      {before && (
        <div className="measure-row is-before">
          <span>
            <i style={{ "--w": before.share } as CSSProperties} />
          </span>
          <b>{before.value}</b>
        </div>
      )}
      <div className="measure-row">
        {share !== undefined && (
          <span>
            <i style={{ "--w": share } as CSSProperties} />
          </span>
        )}
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function Work() {
  return (
    <div className="cv-work">
      <Heading lines={["Dự án đã làm", "và kết quả đo được"]} />
      <Deck as="ol" className="work-pile" label="Chọn dự án">
        {cvProjects.map((project, index) => (
          <WorkCard key={project.id} project={project} index={index} />
        ))}
      </Deck>
    </div>
  );
}

function WorkCard({ project, index }: { project: CvProject; index: number }) {
  const target = useRef<HTMLLIElement>(null);
  // Cards pile up only where a whole card fits on the screen.
  const stacked = useSceneMotion(1001);
  // Swiped cards show the results first and keep the details folded.
  const [unfolded, setUnfolded] = useState(false);
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start end", "start 15%"],
  });
  const rotateX = useScrub(scrollYProgress, [0, 1], [-38, 0]);
  const scale = useScrub(scrollYProgress, [0, 1], [0.9, 1]);
  return (
    <li
      ref={target}
      className={`work-slot ${stacked ? "is-stacked" : ""}`}
      style={{ "--i": index } as CSSProperties}
    >
      <motion.article
        className={`work-card is-${project.id}`}
        style={stacked ? { rotateX, scale } : undefined}
      >
        <div className="work-copy">
          <p className="work-context">{project.context}</p>
          <h3>{project.name}</h3>
          <p className="work-role">{project.role}</p>
          <ul className={unfolded ? "is-unfolded" : ""}>
            {project.work.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <button
            className="work-more"
            aria-expanded={unfolded}
            onClick={() => setUnfolded((value) => !value)}
          >
            Phần việc đã làm <ChevronDown size={18} />
          </button>
          <div className="work-foot">
            <a href={project.source} target="_blank" rel="noreferrer">
              <Github size={18} /> Mã nguồn <ArrowUpRight size={16} />
            </a>
            {project.demo && (
              <a href={project.demo} target="_blank" rel="noreferrer">
                Bản chạy thử <ArrowUpRight size={16} />
              </a>
            )}
            <span>{project.stack.join(", ")}</span>
          </div>
        </div>
        <div className="work-measures">
          {project.measures.map((measure) => (
            <Bar key={measure.label} measure={measure} />
          ))}
          {project.note && <p className="work-note">{project.note}</p>}
        </div>
      </motion.article>
    </li>
  );
}

function Skills() {
  return (
    <div className="cv-skills">
      <div>
        <Heading lines={["Kỹ năng"]} />
        <dl>
          {skills.map((group) => (
            <div key={group.name}>
              <dt>{group.name}</dt>
              <dd>
                {group.items.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="cv-certificates">
        <Heading lines={["Chứng chỉ"]}>
          <p>AWS Academy Graduate, 2026</p>
        </Heading>
        <ul>
          {certificates.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
