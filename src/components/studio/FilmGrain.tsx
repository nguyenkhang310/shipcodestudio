import { useEffect, useRef } from "react";

const SIZE = 256;

/** A still tile of noise, shifted a few times a second to look like film. */
export function FilmGrain() {
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIZE;
    const context = canvas.getContext("2d");
    if (!context || !layer.current) return;
    const image = context.createImageData(SIZE, SIZE);
    for (let index = 0; index < image.data.length; index += 4) {
      image.data.fill(Math.random() < 0.5 ? 0 : 255, index, index + 3);
      image.data[index + 3] = Math.random() * 15;
    }
    context.putImageData(image, 0, 0);
    layer.current.style.backgroundImage = `url(${canvas.toDataURL()})`;
  }, []);
  return (
    <div className="cine-grain" aria-hidden="true">
      <div ref={layer} />
    </div>
  );
}
