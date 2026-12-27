import {
  Children,
  useEffect,
  useRef,
  useState,
  type ElementType,
  type ReactNode,
} from "react";

/**
 * A row of cards. Wide screens lay it out as the section wants; on phones and
 * tablets it is swiped sideways, one card at a time, with tabs below it.
 */
export function Deck({
  as: Row = "div",
  className = "",
  names,
  label,
  onSettle,
  children,
}: {
  as?: ElementType;
  className?: string;
  /** Text of each tab, or nothing for plain marks. */
  names?: string[];
  label: string;
  /** The card that has come to rest in the middle. */
  onSettle?: (index: number) => void;
  children: ReactNode;
}) {
  const row = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const count = Children.count(children);

  useEffect(() => {
    const element = row.current!;
    let frame = 0;
    const update = () => {
      frame = 0;
      const middle = element.scrollLeft + element.clientWidth / 2;
      const atEnd =
        element.scrollLeft > 0 &&
        element.scrollLeft >= element.scrollWidth - element.clientWidth - 2;
      const cards = [...element.children] as HTMLElement[];
      const away = cards.map((card) =>
        Math.abs(card.offsetLeft + card.offsetWidth / 2 - middle),
      );
      const nearest = away.indexOf(Math.min(...away));
      setActive(
        element.scrollLeft < 2 ? 0 : atEnd ? cards.length - 1 : nearest,
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    element.addEventListener("scroll", schedule, { passive: true });
    return () => {
      element.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  const settle = useRef(onSettle);
  settle.current = onSettle;
  useEffect(() => settle.current?.(active), [active]);

  function show(index: number) {
    const element = row.current!;
    const card = element.children[index] as HTMLElement;
    element.scrollTo({
      left: card.offsetLeft - (element.clientWidth - card.offsetWidth) / 2,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  return (
    <>
      <Row ref={row} className={`deck ${className}`}>
        {children}
      </Row>
      <div className="deck-tabs" role="group" aria-label={label}>
        {Array.from({ length: count }, (_, index) => (
          <button
            key={index}
            aria-label={names ? undefined : `${label}, mục ${index + 1}`}
            aria-pressed={active === index}
            onClick={() => show(index)}
          >
            <i />
            {names?.[index]}
          </button>
        ))}
      </div>
    </>
  );
}
