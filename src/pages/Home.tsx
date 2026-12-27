import { ArrowUpRight } from "lucide-react";
import { FigureFlight } from "@/components/studio/FigureFlight";
import { FinaleScene } from "@/components/studio/FinaleScene";
import { FounderScene } from "@/components/studio/FounderScene";
import { HeroScene } from "@/components/studio/HeroScene";
import { SceneTitle } from "@/components/studio/Motion";
import { PricingOptions } from "@/components/studio/PricingOptions";
import { ProjectExplorer } from "@/components/studio/ProjectExplorer";
import { ProjectTheatre } from "@/components/studio/ProjectTheatre";
import { ServiceReel } from "@/components/studio/ServiceReel";
import { Statement } from "@/components/studio/Statement";
import { TikTok } from "@/components/studio/TikTok";
import { founder } from "@/lib/studio";

export default function Home() {
  return (
    <main id="main-content" className="cinema">
      <HeroScene />
      <Statement text="Bạn mang đến ý tưởng, đề cương hoặc một bài toán cần giải. ShipCode chốt phạm vi trước khi làm, gửi bản chạy thử theo từng mốc để bạn góp ý, rồi bàn giao mã nguồn kèm hướng dẫn cài đặt." />
      <section id="du-an" className="cine-projects">
        <div className="cine-container">
          <SceneTitle title="Dự án & mã nguồn">
            <p>
              Video quay từ các dự án của Nguyên Khang và nhóm. Cuộn để xem lần
              lượt.
            </p>
            <a href={founder.github} target="_blank" rel="noreferrer">
              GitHub nguyenkhang310 <ArrowUpRight size={16} />
            </a>
          </SceneTitle>
        </div>
        <ProjectTheatre />
        <div className="cine-container">
          <ProjectExplorer />
          <TikTok compact />
        </div>
      </section>
      <FigureFlight />
      <section id="dich-vu" className="cine-services">
        <ServiceReel />
      </section>
      <section id="chi-phi" className="cine-pricing">
        <div className="cine-container">
          <SceneTitle title="Chi phí thực hiện">
            <p>
              Gửi mô tả hoặc đề cương đang có. ShipCode sẽ xem yêu cầu, trao đổi
              phần cần làm và gửi báo giá trước khi bắt đầu.
            </p>
          </SceneTitle>
          <PricingOptions />
        </div>
      </section>
      <section id="founder" className="cine-founder">
        <FounderScene />
      </section>
      <FinaleScene id="lien-he-home" />
    </main>
  );
}
