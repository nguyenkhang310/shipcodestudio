import { startTransition, useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Dock } from "@/components/Dock";
import { Heading } from "@/components/show/Heading";
import { ShowScene } from "@/components/show/ShowScene";
import { FinaleScene } from "@/components/studio/FinaleScene";
import { FounderScene } from "@/components/studio/FounderScene";
import { PricingOptions } from "@/components/studio/PricingOptions";
import { ProjectExplorer } from "@/components/studio/ProjectExplorer";
import { ProjectWall } from "@/components/studio/ProjectWall";
import { ServiceContainers } from "@/components/studio/ServiceContainers";
import { TikTok } from "@/components/studio/TikTok";
import { founder } from "@/lib/studio";

export default function Home() {
  // The first screen comes first; the ten screens below it follow in small
  // steps. A link to a section needs the whole page at once.
  const [whole, setWhole] = useState(() => window.location.hash !== "");
  useEffect(() => startTransition(() => setWhole(true)), []);
  return (
    <main id="main-content" className="home">
      <ShowScene />
      {whole && <Sections />}
    </main>
  );
}

function Sections() {
  return (
    <>
      <section className="more" aria-label="Dự án khác">
        <Heading lines={["Thêm dự án", "& mã nguồn"]}>
          <p>Nguyên Khang làm riêng hoặc cùng nhóm. Bấm vào ảnh để xem chi tiết.</p>
          <a className="cta is-line" href={founder.github} target="_blank" rel="noreferrer">
            GitHub nguyenkhang310 <ArrowUpRight size={18} />
          </a>
        </Heading>
        <ProjectWall />
        <ProjectExplorer />
      </section>
      <TikTok />
      <section id="dich-vu" className="services">
        <Heading lines={["Dịch vụ", "ShipCODE nhận làm"]} />
        <ServiceContainers />
      </section>
      <section id="chi-phi" className="pricing">
        <Heading lines={["Chi phí", "thực hiện"]}>
          <p>
            Gửi mô tả hoặc đề cương đang có. ShipCODE sẽ xem yêu cầu, trao đổi
            phần cần làm và gửi báo giá trước khi bắt đầu.
          </p>
        </Heading>
        <PricingOptions />
      </section>
      <section id="founder" className="cv">
        <FounderScene />
      </section>
      <FinaleScene id="lien-he-home" />
      <Dock />
    </>
  );
}
