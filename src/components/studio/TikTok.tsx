import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useScroll } from "framer-motion";
import {
  ArrowUpRight,
  Home,
  MessageSquare,
  Plus,
  RotateCw,
  ShoppingBag,
  User,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Heading } from "@/components/show/Heading";
import { useMediaQuery } from "@/hooks/use-media-query";
import { BrandMark } from "./BrandMark";
import { Deck } from "./Deck";
import { IPhone } from "./IPhone";
import { useSceneMotion, useScrub } from "./scene";
const origin = "https://www.tiktok.com",
  profile = `${origin}/@shipcodestudio`;
export const pinnedTikToks = [
  { id: "7653750383654915348", label: "Video TikTok ShipCODE 1" },
  { id: "7632596989884157204", label: "Video TikTok ShipCODE 2" },
] as const;
/** Width the player is laid out at, in iOS points, before it is scaled down. */
const PLAYER_WIDTH = 402;

/**
 * Tab bar of the TikTok app on iOS. It is a picture, not a control. The channel
 * name and the counters above it come from TikTok's own player.
 */
function AppChrome() {
  return (
    <div className="tok-app" aria-hidden="true">
      <div className="tok-bar">
        <b>
          <Home fill="currentColor" />
          Trang chủ
        </b>
        <span>
          <ShoppingBag />
          Cửa hàng
        </span>
        <i>
          <Plus />
        </i>
        <span>
          <MessageSquare />
          Hộp thư
        </span>
        <span>
          <User />
          Hồ sơ
        </span>
      </div>
    </div>
  );
}

function TikTokPlayer({ id, label }: { id: string; label: string }) {
  const host = useRef<HTMLDivElement>(null),
    video = useRef<HTMLDivElement>(null),
    frame = useRef<HTMLIFrameElement>(null);
  const [near, setNear] = useState(false),
    [ready, setReady] = useState(false),
    [failed, setFailed] = useState(false),
    [attempt, setAttempt] = useState(0),
    [loud, setLoud] = useState(false);
  const send = useCallback(
    (type: string) =>
      frame.current?.contentWindow?.postMessage(
        { "x-tiktok-player": true, type },
        origin,
      ),
    [],
  );
  useEffect(() => {
    if (!host.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(host.current);
    return () => observer.disconnect();
  }, []);
  // The player keeps its text at a fixed size, so it is laid out at the width
  // of a real iPhone and scaled to the one on the page.
  useEffect(() => {
    const box = video.current;
    if (!box) return;
    const observer = new ResizeObserver(([entry]) =>
      box.style.setProperty(
        "--fit",
        String(entry.contentRect.width / PLAYER_WIDTH || 1),
      ),
    );
    observer.observe(box);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return;
    const timer = window.setTimeout(() => setFailed(true), 15000);
    const message = (event: MessageEvent) => {
      if (
        event.origin !== origin ||
        event.source !== frame.current?.contentWindow ||
        !event.data ||
        typeof event.data !== "object" ||
        event.data["x-tiktok-player"] !== true
      )
        return;
      const data = event.data;
      if (
        data.type === "onPlayerReady" ||
        (data.type === "onStateChange" && data.value === 1)
      ) {
        clearTimeout(timer);
        setReady(true);
        setFailed(false);
        if (data.type === "onPlayerReady") {
          send("mute");
          send("play");
        }
      }
      if (data.type === "onPlayerError" && data.value?.errorCode !== 3002) {
        clearTimeout(timer);
        setFailed(true);
      }
    };
    window.addEventListener("message", message);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("message", message);
    };
  }, [near, attempt, send]);
  function retry() {
    setReady(false);
    setFailed(false);
    setLoud(false);
    setAttempt((v) => v + 1);
  }
  function toggleSound() {
    send(loud ? "mute" : "unMute");
    setLoud(!loud);
  }
  const playing = ready && !failed;
  return (
    <div className="tok-phone" ref={host}>
      <IPhone>
        <div className="tok-video" ref={video}>
          {near && (
            <iframe
              key={attempt}
              ref={frame}
              src={`${origin}/player/v1/${id}?autoplay=1&loop=1&muted=1&controls=0&rel=0&description=0&music_info=0`}
              title={label}
              allow="autoplay; encrypted-media; fullscreen"
              className={playing ? "is-ready" : ""}
            />
          )}
        </div>
        <div className={`tok-cover ${playing ? "is-hidden" : ""}`}>
          <BrandMark size={150} decorative />
          <strong>@shipcodestudio</strong>
          {failed ? (
            <>
              <p>TikTok hiện chưa tải được.</p>
              <button className="cta" onClick={retry}>
                <RotateCw size={16} /> Thử lại
              </button>
            </>
          ) : (
            <p>{near ? "Đang tải video…" : "Video trên TikTok"}</p>
          )}
        </div>
        <AppChrome />
      </IPhone>
      <div className="tok-actions">
        <button onClick={toggleSound} disabled={!playing} aria-pressed={loud}>
          {loud ? <Volume2 size={18} /> : <VolumeX size={18} />}
          {loud ? "Tắt tiếng" : "Bật tiếng"}
        </button>
        <a
          href={`${profile}/video/${id}`}
          target="_blank"
          rel="noreferrer"
          aria-label={`Mở ${label} trên TikTok`}
        >
          Mở TikTok <ArrowUpRight size={16} />
        </a>
      </div>
    </div>
  );
}

/** The studio's channel: two iPhones playing the pinned videos. */
export function TikTok() {
  const target = useRef<HTMLElement>(null);
  const live = useSceneMotion();
  // On phones the two are swiped, and turn with the swipe instead.
  const swiped = useMediaQuery("(max-width: 860px)");
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start end", "end start"],
  });
  const slide = useScrub(scrollYProgress, [0, 1], ["12%", "-46%"]);
  const left = {
    rotateY: useScrub(scrollYProgress, [0.08, 0.5, 1], [68, 13, -8]),
    rotateZ: useScrub(scrollYProgress, [0.08, 0.5, 1], [-20, -5, 0]),
    y: useScrub(scrollYProgress, [0.08, 0.5, 1], [260, 0, -60]),
  };
  const right = {
    rotateY: useScrub(scrollYProgress, [0.08, 0.5, 1], [-74, -13, 8]),
    rotateZ: useScrub(scrollYProgress, [0.08, 0.5, 1], [24, 5, 0]),
    y: useScrub(scrollYProgress, [0.08, 0.5, 1], [420, 34, -130]),
  };
  const poses = [left, right];
  return (
    <section ref={target} className="tok" aria-label="Kênh TikTok ShipCODE">
      <motion.p
        className="tok-name"
        aria-hidden="true"
        style={live ? { x: slide } : undefined}
      >
        @shipcodestudio
      </motion.p>
      <div className="tok-copy">
        <Heading lines={["Xem ShipCODE", "trên TikTok"]}>
          <p>Video quay từ các sản phẩm ShipCODE làm ra.</p>
        </Heading>
        <a
          className="cta tok-follow"
          href={profile}
          target="_blank"
          rel="noreferrer"
        >
          Theo dõi @shipcodestudio <ArrowUpRight size={20} />
        </a>
      </div>
      <div className="tok-row">
        <Deck className="tok-phones" label="Chọn video">
          {pinnedTikToks.map((video, index) => (
            <motion.div
              key={video.id}
              style={live && !swiped ? poses[index] : undefined}
            >
              <TikTokPlayer {...video} />
            </motion.div>
          ))}
        </Deck>
      </div>
    </section>
  );
}
