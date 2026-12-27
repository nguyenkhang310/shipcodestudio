/**
 * A cloud of glowing dust that gathers into shapes, drawn with plain WebGL.
 * A shape is a list of x, y, z positions in CSS pixels, measured from the
 * middle of the canvas, with y pointing down and z pointing at the viewer.
 */
export type Shape = Float32Array;

/** Distance from the camera to the plane where shapes sit, in CSS pixels. */
const FOCAL = 1100;

const VERTEX = `
attribute vec3 origin;
attribute vec3 goal;
attribute vec4 seed;
uniform vec2 view;
uniform vec2 center;
uniform vec2 turn;
uniform float blend;
uniform float time;
uniform float density;
uniform float swirl;
uniform float burst;
uniform float strength;
varying float light;
varying float warm;
void main() {
  // Every grain leaves at its own moment.
  float t = clamp(blend * 1.6 - seed.x * 0.6, 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);
  float loose = 4.0 * t * (1.0 - t);
  float phase = seed.y * 6.2832;
  vec3 p = mix(origin, goal, t);
  p += loose * swirl * vec3(
    sin(p.y * 0.006 + time * 0.5 + phase),
    cos(p.x * 0.005 + time * 0.4 + phase * 1.7),
    sin((p.x - p.y) * 0.004 + phase)
  );
  p.z += loose * burst * seed.z;
  p.xy += 1.1 * vec2(sin(time * 0.9 + phase * 3.0), cos(time * 0.7 + phase * 5.0));
  float c = cos(turn.x);
  float s = sin(turn.x);
  p.xz = vec2(c * p.x + s * p.z, c * p.z - s * p.x);
  c = cos(turn.y);
  s = sin(turn.y);
  p.yz = vec2(c * p.y - s * p.z, c * p.z + s * p.y);
  float near = ${FOCAL.toFixed(1)} - p.z;
  if (near < 90.0) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    return;
  }
  float depth = ${FOCAL.toFixed(1)} / near;
  vec2 spot = (center + p.xy * depth) * 2.0 / view;
  gl_Position = vec4(spot.x, -spot.y, 0.0, 1.0);
  // Grains away from the focal plane open up into soft discs, like a lens.
  float size = (0.9 + seed.w * 1.3) * min(depth, 2.2);
  float blur = clamp((abs(p.z) - 170.0) / 620.0, 0.0, 1.0) * 11.0;
  gl_PointSize = (size + blur) * density;
  light = strength * pow(size / (size + blur), 1.45) * (0.55 + 0.45 * sin(time * 1.3 + phase * 7.0));
  warm = step(0.7, seed.z);
}`;

const FRAGMENT = `
precision mediump float;
varying float light;
varying float warm;
void main() {
  float edge = smoothstep(0.5, 0.3, length(gl_PointCoord - 0.5));
  vec3 color = mix(vec3(0.96, 0.96, 0.97), vec3(1.0, 0.8, 0.25), warm);
  gl_FragColor = vec4(color, 1.0) * edge * light;
}`;

export type DustFrame = {
  /** 0 is the first shape, 1 the second; fractions are in between. */
  position: number;
  strength: number;
  turn: [number, number];
  center: [number, number];
  swirl: number;
  burst: number;
  time: number;
};

export type Dust = {
  resize(width: number, height: number, density: number): void;
  setShapes(shapes: Shape[]): void;
  draw(frame: DustFrame): void;
  dispose(): void;
};

/** Returns null where WebGL is unavailable; scenes stay readable without it. */
export function createDust(canvas: HTMLCanvasElement, count: number): Dust | null {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    depth: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(0, 0, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const at = {
    view: uniform("view"),
    center: uniform("center"),
    turn: uniform("turn"),
    blend: uniform("blend"),
    time: uniform("time"),
    density: uniform("density"),
    swirl: uniform("swirl"),
    burst: uniform("burst"),
    strength: uniform("strength"),
  };
  const bind = (name: string, buffer: WebGLBuffer, size: number) => {
    const location = gl.getAttribLocation(program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
  };
  const upload = (data: Float32Array) => {
    const buffer = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return buffer;
  };
  bind("seed", upload(Float32Array.from({ length: count * 4 }, Math.random)), 4);

  let buffers: WebGLBuffer[] = [];
  return {
    resize(width, height, density) {
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at.view, width, height);
      gl.uniform1f(at.density, density);
    },
    setShapes(shapes) {
      buffers.forEach((buffer) => gl.deleteBuffer(buffer));
      buffers = shapes.map(upload);
    },
    draw(frame) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (buffers.length < 2 || frame.strength <= 0) return;
      const index = Math.min(
        buffers.length - 2,
        Math.max(0, Math.floor(frame.position)),
      );
      bind("origin", buffers[index], 3);
      bind("goal", buffers[index + 1], 3);
      gl.uniform1f(at.blend, Math.min(1, Math.max(0, frame.position - index)));
      gl.uniform1f(at.time, frame.time);
      gl.uniform1f(at.swirl, frame.swirl);
      gl.uniform1f(at.burst, frame.burst);
      gl.uniform1f(at.strength, frame.strength);
      gl.uniform2f(at.turn, ...frame.turn);
      gl.uniform2f(at.center, ...frame.center);
      gl.drawArrays(gl.POINTS, 0, count);
    },
    dispose() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

/* ---------- Shapes ---------- */

const between = (from: number, to: number) => from + Math.random() * (to - from);
/** Bell-shaped random number, mostly within -1 and 1. */
const bell = () => (Math.random() + Math.random() + Math.random() - 1.5) / 0.9;

function build(
  count: number,
  point: () => [number, number, number],
  yaw = 0,
  pitch = 0,
): Shape {
  const shape = new Float32Array(count * 3);
  const [cy, sy, cp, sp] = [
    Math.cos(yaw),
    Math.sin(yaw),
    Math.cos(pitch),
    Math.sin(pitch),
  ];
  for (let index = 0; index < count; index++) {
    const [x, y, z] = point();
    const turned = cy * z - sy * x;
    shape[index * 3] = cy * x + sy * z;
    shape[index * 3 + 1] = cp * y - sp * turned;
    shape[index * 3 + 2] = cp * turned + sp * y;
  }
  return shape;
}

/** Loose dust spread through the whole room. */
export const scattered = (count: number, width: number, height: number) =>
  build(count, () => [
    between(-0.95, 0.95) * width,
    between(-0.95, 0.95) * height,
    between(-900, 620),
  ]);

/** A spiral galaxy: an idea before it has a form. */
export const galaxy = (count: number, size: number) =>
  build(
    count,
    () => {
      if (Math.random() < 0.16)
        return [bell() * size * 0.2, bell() * size * 0.13, bell() * size * 0.2];
      const distance = Math.pow(Math.random(), 0.62) * 1.45;
      const arm = Math.floor(Math.random() * 3) * ((Math.PI * 2) / 3);
      const angle =
        arm + distance * 3.1 + (bell() * 0.36) / (distance * 0.8 + 0.35);
      return [
        Math.cos(angle) * distance * size,
        bell() * size * 0.05,
        Math.sin(angle) * distance * size,
      ];
    },
    0.2,
    0.62,
  );

/** A cube drawn as a lattice: the scope, with every edge agreed on. */
export const lattice = (count: number, size: number) => {
  const half = size * 0.68;
  const steps = [-1, -1 / 3, 1 / 3, 1];
  const pick = () => steps[Math.floor(Math.random() * 4)];
  const side = () => (Math.random() < 0.5 ? -1 : 1);
  return build(
    count,
    () => {
      const frame = Math.random() < 0.5;
      const lines = frame ? [side(), side()] : [pick(), pick()];
      lines.splice(Math.floor(Math.random() * 3), 0, between(-1, 1));
      const [x, y, z] = lines.map((value) => value * half + bell() * 0.7);
      return [x, y, z];
    },
    0.62,
    0.42,
  );
};

/** A phone running an app: the build that is sent for feedback. */
export const phone = (count: number, size: number) => {
  const height = size * 2;
  const width = height * 0.485;
  const radius = width * 0.17;
  const depth = size * 0.055;
  const [w, h] = [width / 2, height / 2];
  const line = (x1: number, y1: number, x2: number, y2: number) => () => {
    const t = Math.random();
    return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, depth] as const;
  };
  const block = (x: number, y: number, bw: number, bh: number) => () =>
    [between(x, x + bw), between(y, y + bh), depth] as const;
  const shell = (z: number) => () => {
    // Walks along a rounded rectangle.
    const [sw, sh] = [width - 2 * radius, height - 2 * radius];
    const arc = Math.PI * 2 * radius;
    const at = Math.random() * (2 * sw + 2 * sh + arc);
    const flip = Math.random() < 0.5 ? -1 : 1;
    if (at < 2 * sw) return [between(-sw / 2, sw / 2), flip * h, z] as const;
    if (at < 2 * sw + 2 * sh)
      return [flip * w, between(-sh / 2, sh / 2), z] as const;
    const angle = Math.random() * Math.PI * 2;
    return [
      Math.sign(Math.cos(angle)) * (w - radius) + Math.cos(angle) * radius,
      Math.sign(Math.sin(angle)) * (h - radius) + Math.sin(angle) * radius,
      z,
    ] as const;
  };
  const left = -w * 0.8;
  const full = w * 1.6;
  const chart = [0.34, 0.55, 0.42, 0.74, 0.6, 0.95];
  // Each part with the share of dust it receives.
  const parts: [number, () => readonly [number, number, number]][] = [
    [22, shell(depth)],
    [12, shell(-depth)],
    [4, block(-w * 0.26, -h * 0.93, w * 0.52, h * 0.045)],
    [5, block(left, -h * 0.79, full * 0.52, h * 0.05)],
    [3, block(left, -h * 0.7, full * 0.34, h * 0.022)],
    ...chart.map((value, index): [number, () => readonly [number, number, number]] => {
      const column = full / chart.length;
      const tall = h * 0.5 * value;
      return [
        value * 7,
        block(left + index * column, -h * 0.08 - tall, column * 0.62, tall),
      ];
    }),
    [4, line(left, -h * 0.05, left + full, -h * 0.05)],
    ...[0.08, 0.25, 0.42].flatMap(
      (y): [number, () => readonly [number, number, number]][] => [
        [3, block(left, h * y, w * 0.2, h * 0.1)],
        [2.5, block(left + w * 0.3, h * (y + 0.012), full * 0.5, h * 0.026)],
        [1.8, block(left + w * 0.3, h * (y + 0.066), full * 0.32, h * 0.018)],
      ],
    ),
    [9, block(left, h * 0.66, full, h * 0.12)],
    [2, block(-w * 0.28, h * 0.92, w * 0.56, h * 0.014)],
  ];
  const total = parts.reduce((sum, [share]) => sum + share, 0);
  return build(
    count,
    () => {
      let at = Math.random() * total;
      const part = parts.find(([share]) => (at -= share) <= 0) ?? parts[0];
      const [x, y, z] = part[1]();
      return [x, y, z + bell() * 1.5];
    },
    -0.5,
    0.12,
  );
};

/** Picks `count` random inked pixels from a drawing. */
function sampler(
  width: number,
  height: number,
  draw: (context: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(width));
  canvas.height = Math.max(1, Math.ceil(height));
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.fillStyle = "#000";
  draw(context);
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  const inked: number[] = [];
  for (let index = 3; index < data.length; index += 4)
    if (data[index] > 140) inked.push(index >> 2);
  return (): [number, number] => {
    const pixel = inked[Math.floor(Math.random() * inked.length)] ?? 0;
    return [
      (pixel % canvas.width) + Math.random(),
      Math.floor(pixel / canvas.width) + Math.random(),
    ];
  };
}

/** Source code, as a solid sign. */
export const codeSign = (count: number, size: number) => {
  const height = size * 1.5;
  const width = size * 3.2;
  const sample = sampler(width, height, (context) => {
    context.font = `700 ${size * 1.15}px ui-monospace, Menlo, Consolas, monospace`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText("</>", width / 2, height / 2, width);
  });
  return build(
    count,
    () => {
      const [x, y] = sample();
      const face = Math.random() < 0.62 ? 1 : between(-1, 1);
      return [x - width / 2, y - height / 2, face * size * 0.13];
    },
    0.42,
    0.1,
  );
};

type Glyph = { text: string; x: number; baseline: number };

/** Where each character of `element` is painted, relative to `frame`. */
export function layoutGlyphs(element: HTMLElement, frame: HTMLElement) {
  const origin = frame.getBoundingClientRect();
  const style = getComputedStyle(element);
  const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const context = document.createElement("canvas").getContext("2d")!;
  context.font = font;
  const ascent = context.measureText("O").fontBoundingBoxAscent;
  const glyphs: Glyph[] = [];
  const range = document.createRange();
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    for (let index = 0; index < node.data.length; index++) {
      range.setStart(node, index);
      range.setEnd(node, index + 1);
      const box = range.getBoundingClientRect();
      if (!box.width) continue;
      glyphs.push({
        text: node.data[index],
        x: box.left - origin.left,
        baseline: box.top - origin.top + ascent,
      });
    }
  }
  return { font, glyphs, width: origin.width, height: origin.height };
}

/** Dust lying exactly on the letters of an element that is already laid out. */
export function lettering(
  count: number,
  element: HTMLElement,
  frame: HTMLElement,
): Shape {
  const { font, glyphs, width, height } = layoutGlyphs(element, frame);
  const sample = sampler(width, height, (context) => {
    context.font = font;
    glyphs.forEach(({ text, x, baseline }) =>
      context.fillText(text, x, baseline),
    );
  });
  return build(count, () => {
    const [x, y] = sample();
    return [x - width / 2, y - height / 2, 0];
  });
}
