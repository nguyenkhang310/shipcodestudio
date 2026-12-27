import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import {
  Container,
  LayoutGrid,
  MessageCircle,
  ReceiptText,
  UserRound,
} from "lucide-react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useActiveSection } from "@/lib/useActiveSection";
import { useFollowAnchor } from "@/lib/useFollowAnchor";

const links = [
  { to: "/#du-an", label: "Dự án", Icon: LayoutGrid },
  { to: "/#dich-vu", label: "Dịch vụ", Icon: Container },
  { to: "/#chi-phi", label: "Chi phí", Icon: ReceiptText },
  { to: "/#founder", label: "Founder", Icon: UserRound },
];

/** Bar at the thumb on phones: the sections of the home page, and contact. */
export function Dock() {
  const phone = useMediaQuery("(max-width: 800px)");
  // The page itself moves when it enters, which would carry the bar along.
  return phone ? createPortal(<Bar />, document.body) : null;
}

function Bar() {
  const active = useActiveSection(true);
  const follow = useFollowAnchor();
  const [covered, setCovered] = useState(true);
  // The opening show and the closing screen have their own buttons there.
  useEffect(() => {
    const inView = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries)
          if (isIntersecting) inView.add(target);
          else inView.delete(target);
        setCovered(inView.size > 0);
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    document
      .querySelectorAll(".show, .show-still, .finale, .studio-footer")
      .forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
  return (
    <nav className={`dock ${covered ? "" : "is-on"}`} aria-label="Đi nhanh">
      {links.map(({ to, label, Icon }) => (
        <Link
          key={to}
          to={to}
          aria-current={active === to.slice(2) ? "location" : undefined}
          onClick={(event) => follow(event, to)}
        >
          <Icon size={21} />
          {label}
        </Link>
      ))}
      <Link to="/lien-he" className="is-contact">
        <MessageCircle size={21} />
        Liên hệ
      </Link>
    </nav>
  );
}
