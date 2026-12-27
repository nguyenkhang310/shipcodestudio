import { Suspense, useEffect, useRef } from "react";
import { useLocation, useOutlet } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
} from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SmoothScroll } from "@/components/studio/SmoothScroll";
import { restingTop, useTravel } from "@/lib/useTravel";
function RouteScroll({ expectedPath }: { expectedPath: string }) {
  const { pathname, hash } = useLocation(),
    travel = useTravel(),
    arrived = useRef(false);
  useEffect(() => {
    if (pathname !== expectedPath) return;
    const frame = requestAnimationFrame(() => {
      const target = hash ? document.getElementById(hash.slice(1)) : null;
      // A page that has just opened starts at its place instead of moving
      // there. Without a section it is at the top, or where someone already
      // scrolled while it was loading.
      if (target || arrived.current)
        travel(target ? restingTop(target) : 0, { instant: !arrived.current });
      arrived.current = true;
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash, travel, expectedPath]);
  return null;
}
function AnimatedRoutes() {
  const { pathname } = useLocation(),
    outlet = useOutlet(),
    reduced = useReducedMotion();
  return (
    // index.html already shows the first screen of the home page.
    <AnimatePresence mode="wait" initial={pathname !== "/"}>
      <motion.div
        className="route-view"
        key={pathname}
        initial={{ opacity: 0, y: reduced ? 0 : 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.12 } }}
        transition={{ duration: reduced ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
      >
        <Suspense
          fallback={
            <main id="main-content" className="route-loading" role="status">
              <span>Đang mở trang…</span>
            </main>
          }
        >
          {outlet}
          <RouteScroll expectedPath={pathname} />
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}
export const Layout = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    const titles: Record<string, string> = {
      "/": "Phát triển phần mềm theo yêu cầu",
      "/dich-vu": "Dịch vụ",
      "/du-an": "Dự án",
      "/quy-trinh": "Cách làm việc",
      "/bang-gia": "Chi phí",
      "/cong-nghe": "Công nghệ",
      "/blog": "Góc chia sẻ",
      "/faq": "Câu hỏi thường gặp",
      "/lien-he": "Liên hệ",
    };
    document.title = `ShipCODE - ${titles[pathname] || (pathname.startsWith("/blog/") ? "Góc chia sẻ" : "Không tìm thấy trang")}`;
  }, [pathname]);
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <a href="#main-content" className="skip-link">
          Đến nội dung chính
        </a>
        <Navbar />
        <AnimatedRoutes />
        <Footer />
      </SmoothScroll>
    </MotionConfig>
  );
};
