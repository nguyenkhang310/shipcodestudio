/** iPhone and laptop from the ShipCODE presentations. One unit is 1 cm. */
import {
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DataTexture,
  ExtrudeGeometry,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  Shape,
  ShaderMaterial,
  ShapeGeometry,
  SRGBColorSpace,
  type BufferGeometry,
  type Material,
  type Texture,
  type WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

function outline(w: number, h: number, r: number) {
  const s = new Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** Rounded block with softened edges. */
function slab(
  w: number,
  h: number,
  r: number,
  depth: number,
  bevel: number,
  form = outline,
) {
  const geometry = new ExtrudeGeometry(
    form(w - bevel * 2, h - bevel * 2, Math.max(0.01, r - bevel)),
    {
      depth: depth - bevel * 2,
      bevelEnabled: true,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 5,
      curveSegments: 20,
    },
  );
  return geometry.translate(0, 0, -(depth - bevel * 2) / 2);
}

/** Flat rounded panel whose texture coordinates run from 0 to 1. */
function plate(w: number, h: number, r: number, form = outline) {
  const geometry = new ShapeGeometry(form(w, h, r), 24);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++)
    uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5);
  return geometry;
}

function put(geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0) {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  return mesh;
}

const metal = (color: string, roughness: number) =>
  new MeshPhysicalMaterial({
    color,
    metalness: 1,
    roughness,
    clearcoat: 0.25,
    clearcoatRoughness: 0.4,
  });

const blank = new DataTexture(new Uint8Array([13, 13, 14, 255]), 1, 1);
blank.needsUpdate = true;

/** Lit display. `sheen` moves a soft highlight across the glass. */
const display = () =>
  new ShaderMaterial({
    toneMapped: false,
    uniforms: {
      map: { value: blank },
      sheen: { value: 0 },
      top: { value: 0 },
      cover: { value: 0 },
    },
    vertexShader:
      "varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `uniform sampler2D map; uniform float sheen,top,cover; varying vec2 v;
      void main(){
        float g=smoothstep(.16,0.,abs(v.x*.8+v.y*.35-sheen));
        // Keep strips free for the status bar and the home indicator; they
        // take the colour of the nearest edge of the app.
        float foot=step(.001,top)*.02;
        vec2 q=vec2(v.x,clamp(mix(foot*.32,1.,(v.y-foot)/(1.-top-foot)),.003,.997));
        if(v.y<foot) q.x=.03;
        // Paint over the island and red dot that iOS records.
        if(cover>.5&&q.y>.934&&q.x>.24&&q.x<.76) q.x=.235;
        gl_FragColor=vec4(texture2D(map,q,-.6).rgb+g*.05,1.);
      }`,
  });

export interface Device {
  model: Group;
  lid?: Group;
  show(texture: Texture | null): void;
  sheen(value: number): void;
}

const device = (model: Group, screen: ShaderMaterial, lid?: Group): Device => ({
  model,
  lid,
  show: (texture) => {
    screen.uniforms.map.value = texture ?? blank;
  },
  sheen: (value) => {
    screen.uniforms.sheen.value = value;
  },
});

/** One unit of the drawing is 23.4 mm, as in the SeamNest presentation. */
const UNIT = 2.3366;
/** iPhone, 71.5 x 149.6 x 8.25 mm with a 1.4 mm black border. */
const W = 3.06;
const H = 6.4;
const D = 0.352;
const R = 0.6;
const EDGE = 0.1;
const SW = W - EDGE * 2;
const SH = (SW * 1300) / 600;

/**
 * Corner of a real iPhone: the curve tightens gradually from the straight
 * edge. Pairs are distances to the corner, in radii.
 */
const CORNER = [
  [1.5287, 0], [1.0885, 0], [0.8684, 0], [0.6699, 0.0655], [0.6315, 0.0749],
  [0.3728, 0.1691], [0.1691, 0.3728], [0.0749, 0.6315], [0.0655, 0.6699],
  [0, 0.8684], [0, 1.0885], [0, 1.5287],
];
function smooth(w: number, h: number, r: number) {
  const shape = new Shape();
  [
    [-1, -1, true],
    [1, -1, false],
    [1, 1, true],
    [-1, 1, false],
  ].forEach(([sx, sy, reverse], corner) => {
    const way = reverse ? [...CORNER].reverse() : CORNER;
    const p = way.map(([u, v]) => [
      Number(sx) * (w / 2 - u * r),
      Number(sy) * (h / 2 - v * r),
    ]);
    const bend = (i: number) =>
      shape.bezierCurveTo(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], p[i + 2][0], p[i + 2][1]);
    if (corner) shape.lineTo(p[0][0], p[0][1]);
    else shape.moveTo(p[0][0], p[0][1]);
    bend(1);
    shape.lineTo(p[4][0], p[4][1]);
    bend(5);
    shape.lineTo(p[8][0], p[8][1]);
    bend(9);
  });
  shape.closePath();
  return shape;
}

/** Slab with its front at z = 0. */
const block = (w: number, h: number, r: number, depth: number, bevel: number, form = outline) =>
  slab(w, h, r, depth, bevel, form).translate(0, 0, -depth / 2);

/** Product studio: a dim room with long lamps, which draw the metal edges. */
export function phoneLights(renderer: WebGLRenderer) {
  const room = new Scene();
  room.add(
    new Mesh(
      new BoxGeometry(30, 30, 30),
      new MeshBasicMaterial({ color: "#6a6e78", side: BackSide }),
    ),
  );
  const lamp = (
    [w, h]: [number, number],
    [x, y, z]: [number, number, number],
    power: number,
    tint = "#ffffff",
  ) => {
    const mesh = new Mesh(
      new PlaneGeometry(w, h),
      new MeshBasicMaterial({ color: new Color(tint).multiplyScalar(power) }),
    );
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  lamp([6, 22], [-13, 2, 3], 8);
  lamp([5, 22], [13, 1, 1.5], 7, "#fff4e6");
  lamp([1.4, 24], [12, 0, 7], 12);
  lamp([18, 5], [0, 13, 2], 7);
  lamp([12, 4], [2, -13, 3], 3, "#dfe9ff");
  lamp([2.6, 9], [-9, 7, 11], 5, "#eaf1ff");
  const generator = new PMREMGenerator(renderer);
  const map = generator.fromScene(room, 0.012).texture;
  generator.dispose();
  room.traverse((item) => {
    if (!(item instanceof Mesh)) return;
    item.geometry.dispose();
    (item.material as Material).dispose();
  });
  return map;
}

function painted(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** iOS status bar, 402 x 59 points: time, signal, Wi-Fi and battery. */
const statusBar = () =>
  painted(1206, 177, (g) => {
    g.scale(3, 3);
    g.fillStyle = g.strokeStyle = "#fff";
    g.textAlign = "center";
    g.font = '600 17px -apple-system, "SF Pro Text", "Helvetica Neue", Arial, sans-serif';
    g.fillText("9:41", 71, 39);
    const bar = (x: number, y: number, w: number, h: number, r: number) => {
      g.beginPath();
      g.roundRect(x, y, w, h, r);
    };
    for (let i = 0; i < 4; i++) {
      const tall = 4 + i * 2.7;
      bar(301 + i * 4.8, 38 - tall, 3.2, tall, 0.9);
      g.fill();
    }
    for (const [outer, inner] of [[12.2, 9.4], [7.9, 5.1], [3.6, 0]]) {
      g.beginPath();
      g.arc(334.6, 38.3, outer, -Math.PI * 0.75, -Math.PI * 0.25);
      g.arc(334.6, 38.3, inner, -Math.PI * 0.25, -Math.PI * 0.75, true);
      g.closePath();
      g.fill();
    }
    g.globalAlpha = 0.4;
    bar(348.5, 26.5, 24, 12, 3.8);
    g.stroke();
    bar(374, 30.6, 1.4, 4, 0.7);
    g.fill();
    g.globalAlpha = 1;
    bar(350.5, 28.5, 20, 8, 2.2);
    g.fill();
  });

/** Dynamic Island with the front camera inside. */
const island = () =>
  painted(724, 214, (g) => {
    g.fillStyle = "#000";
    g.beginPath();
    g.roundRect(0, 0, 724, 214, 107);
    g.fill();
    const [x, y] = [617, 107];
    const lens = g.createRadialGradient(x - 8, y - 10, 4, x, y, 46);
    lens.addColorStop(0, "#2b3f74");
    lens.addColorStop(0.35, "#141c3a");
    lens.addColorStop(0.75, "#07090f");
    lens.addColorStop(1, "#000");
    g.fillStyle = lens;
    g.beginPath();
    g.arc(x, y, 46, 0, 7);
    g.fill();
    g.fillStyle = "rgba(190,214,255,.5)";
    g.beginPath();
    g.ellipse(x - 13, y - 15, 7, 4.5, -0.6, 0, 7);
    g.fill();
  });

/** What iOS draws around an app. */
export interface PhoneLook {
  /** Colour of the status bar and the home indicator. */
  ink: "light" | "dark";
  /** The clip has no status bar of its own: leave room and draw one. */
  statusBar?: boolean;
  /** The clip still shows the red recording dot next to the island. */
  recording?: boolean;
  /** Black titanium instead of the natural colour. */
  black?: boolean;
}

export interface Phone extends Device {
  style(look: PhoneLook): void;
}

/** iPhone after the one in the SeamNest and SmartLens presentations. */
export function phone(lights: Texture): Phone {
  const body = new Group();
  body.scale.setScalar(UNIT);
  // Middle of the thickness at the origin, so it turns around itself.
  const all = new Group();
  all.position.z = (D * UNIT) / 2;
  all.scale.setScalar(1);
  const model = new Group();
  model.add(all);
  all.add(body);
  const add = (mesh: Mesh, x = 0, y = 0, z = 0, order = 0) => {
    mesh.position.set(x, y, z);
    mesh.renderOrder = order;
    body.add(mesh);
    return mesh;
  };
  const titanium = new MeshPhysicalMaterial({
    color: "#c4bdb2",
    metalness: 1,
    roughness: 0.27,
    envMap: lights,
    envMapIntensity: 1.25,
    clearcoat: 0.25,
    clearcoatRoughness: 0.35,
  });
  add(new Mesh(block(W, H, R, D, 0.03, smooth), titanium));
  // Antenna lines: thin sheets through the frame that show on its sides.
  const antenna = new MeshStandardMaterial({
    color: "#8d877e",
    roughness: 0.55,
    metalness: 0.15,
    envMap: lights,
    envMapIntensity: 0.8,
  });
  for (const y of [H / 2 - 0.74, 0.74 - H / 2])
    add(new Mesh(new BoxGeometry(W + 0.003, 0.024, D - 0.066), antenna), 0, y, -D / 2);
  for (const x of [0.78 - W / 2, W / 2 - 0.78])
    add(new Mesh(new BoxGeometry(0.024, H + 0.003, D - 0.066), antenna), x, 0, -D / 2);
  // Action, volume up, volume down; power, camera control.
  const slot = new MeshBasicMaterial({ color: "#1a1918" });
  for (const [side, y, long, rise] of [
    [-1, 1.79, 0.33, 0.02],
    [-1, 1.2, 0.5, 0.02],
    [-1, 0.6, 0.5, 0.02],
    [1, 1.06, 0.8, 0.02],
    [1, -0.98, 0.58, 0.003],
  ]) {
    const gap = new Mesh(block(0.137, long + 0.022, 0.068, 0.02, 0.002), slot);
    const key = new Mesh(block(0.115, long, 0.057, 0.05, 0.008), titanium);
    gap.rotation.y = key.rotation.y = (side * Math.PI) / 2;
    add(gap, side * (W / 2 + 0.0015), y, -D / 2);
    add(key, side * (W / 2 + rise), y, -D / 2);
  }
  // Glass, black border and display.
  add(
    new Mesh(plate(W - 0.036, H - 0.036, R - 0.018, smooth), new MeshBasicMaterial({ color: "#050506" })),
    0, 0, 0.0012,
  );
  add(
    new Mesh(
      block(W - 0.056, H - 0.056, R - 0.028, 0.02, 0.009, smooth),
      new MeshPhysicalMaterial({
        color: "#020203",
        roughness: 0.08,
        clearcoat: 1,
        clearcoatRoughness: 0.03,
        envMap: lights,
        envMapIntensity: 0.16,
      }),
    ),
    0, 0, 0.009,
  );
  const face = display();
  add(new Mesh(plate(SW, SH, R - EDGE, smooth), face), 0, 0, 0.0125);
  const over = { transparent: true, depthWrite: false, toneMapped: false };
  const PH = 0.268;
  add(
    new Mesh(plate(0.905, PH, PH / 2), new MeshBasicMaterial({ ...over, map: island() })),
    0, SH / 2 - 0.082 - PH / 2, 0.0165, 2,
  );
  add(
    new Mesh(plate(0.5, 0.02, 0.01), new MeshBasicMaterial({ color: "#16171a" })),
    0, H / 2 - 0.052, 0.0105,
  );
  const tall = (SW * 59) / 402;
  const ink = new MeshBasicMaterial({ ...over, map: statusBar() });
  const status = add(new Mesh(new PlaneGeometry(SW, tall), ink), 0, (SH - tall) / 2, 0.0145, 1);
  const line = new MeshBasicMaterial(over);
  add(
    new Mesh(plate(SW * 0.36, 0.036, 0.018), line),
    0, 0.075 - SH / 2, 0.0145, 1,
  );
  // Reflections on the glass follow the angle of the phone.
  add(
    new Mesh(
      plate(W - 0.07, H - 0.07, R - 0.035, smooth),
      new MeshPhysicalMaterial({
        color: "#000",
        roughness: 0.04,
        envMap: lights,
        envMapIntensity: 0.05,
        transparent: true,
        blending: AdditiveBlending,
        depthWrite: false,
      }),
    ),
    0, 0, 0.019, 3,
  );
  // Back with three cameras, seen while a phone turns in.
  const rear = new Group();
  rear.rotation.y = Math.PI;
  rear.position.z = -D;
  body.add(rear);
  const matte = new MeshPhysicalMaterial({
    color: "#b9b3a9",
    metalness: 0.35,
    roughness: 0.55,
    envMap: lights,
    envMapIntensity: 0.7,
  });
  const attach = (mesh: Mesh, x: number, y: number, z: number) => {
    mesh.position.set(x, y, z);
    rear.add(mesh);
  };
  attach(new Mesh(plate(W - 0.05, H - 0.05, R - 0.025, smooth), matte), 0, 0, 0.002);
  const [cx, cy] = [W / 2 - 0.98, H / 2 - 0.98];
  attach(new Mesh(block(1.64, 1.64, 0.42, 0.09, 0.03, smooth), matte), cx, cy, 0.09);
  const lensGlass = new MeshPhysicalMaterial({
    color: "#04050a",
    roughness: 0.06,
    clearcoat: 1,
    envMap: lights,
    envMapIntensity: 0.5,
  });
  for (const [x, y] of [[0.38, 0.38], [0.38, -0.38], [-0.38, 0]]) {
    const ring = new Mesh(new CylinderGeometry(0.33, 0.33, 0.1, 40), titanium);
    const lens = new Mesh(new CylinderGeometry(0.28, 0.28, 0.104, 40), lensGlass);
    ring.rotation.x = lens.rotation.x = Math.PI / 2;
    attach(ring, cx + x, cy + y, 0.13);
    attach(lens, cx + x, cy + y, 0.133);
  }
  return {
    ...device(model, face),
    style: (look) => {
      titanium.color.set(look.black ? "#3b3c40" : "#c4bdb2");
      antenna.color.set(look.black ? "#2b2c2f" : "#8d877e");
      matte.color.set(look.black ? "#2d2e31" : "#b9b3a9");
      const color = look.ink === "light" ? "#ffffff" : "#000000";
      ink.color.set(color);
      line.color.set(color);
      status.visible = Boolean(look.statusBar);
      face.uniforms.top.value = look.statusBar ? 59 / 871 : 0;
      face.uniforms.cover.value = look.recording ? 1 : 0;
    },
  };
}

function keyboard() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 430;
  const g = canvas.getContext("2d")!;
  g.scale(0.5, 0.5);
  const W = 2048;
  const H = 860;
  const gap = 16;
  const height = (H - 7 * gap) / 6;
  const cap = (x: number, y: number, w: number) => {
    g.fillStyle = "#1b1c20";
    g.beginPath();
    g.roundRect(x, y, w, height, 12);
    g.fill();
  };
  g.fillStyle = "#0c0d0f";
  g.fillRect(0, 0, W, H);
  const rows: [number, string, number, number][] = [
    [14, "", 1, 1],
    [14, "`1234567890-=", 1, 1.5],
    [14, " QWERTYUIOP[]\\", 1.5, 1],
    [13, " ASDFGHJKL;’", 1.85, 1.65],
    [12, " ZXCVBNM,./", 2.35, 2.15],
  ];
  rows.forEach(([count, text, first, last], row) => {
    const y = gap + row * (height + gap);
    const unit = (W - gap) / (count - 2 + first + last);
    let x = gap;
    for (let i = 0; i < count; i++) {
      const w = unit * (i === 0 ? first : i === count - 1 ? last : 1);
      cap(x, y, w - gap);
      const letter = text[i];
      if (letter && letter !== " ") {
        g.fillStyle = "#d9dbe0";
        g.font = "34px Helvetica, Arial, sans-serif";
        g.textAlign = "center";
        g.fillText(letter, x + (w - gap) / 2, y + height / 2 + 12);
      }
      x += w;
    }
  });
  const bottom = [1, 1, 1, 1.25, 5.4, 1.25, 1, 0.98, 0.98, 0.98];
  const sum = bottom.reduce((a, b) => a + b);
  let x = gap;
  for (const width of bottom) {
    const w = ((W - gap) / sum) * width;
    cap(x, gap + 5 * (height + gap), w - gap);
    x += w;
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export const LID_OPEN = Math.PI / 2 - MathUtils.degToRad(108);
export const LID_CLOSED = Math.PI / 2;

export function laptop(): Device {
  const w = 31.26;
  const depth = 22.12;
  const all = new Group();
  const aluminium = metal("#c9ccd1", 0.36);
  const black = new MeshPhysicalMaterial({
    color: "#030304",
    roughness: 0.3,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    envMapIntensity: 0.22,
    specularIntensity: 0.4,
  });
  const flat = (mesh: Mesh) => {
    mesh.rotation.x = -Math.PI / 2;
    return mesh;
  };
  all.add(flat(put(slab(w, depth, 1.1, 1, 0.18), aluminium)));
  all.add(
    flat(
      put(
        plate(27.6, 11.5, 0.35),
        new MeshBasicMaterial({ map: keyboard(), toneMapped: false }),
        0,
        0.512,
        -3.7,
      ),
    ),
  );
  all.add(flat(put(plate(13, 8, 0.4), metal("#bfc2c8", 0.3), 0, 0.51, 6.6)));
  const rim = 0.42;
  const sw = w - 0.22 - rim * 2;
  const sh = sw / 1.6;
  const lh = sh + rim * 2 + 0.22;
  const lid = new Group();
  lid.position.set(0, 0.55, -10.51);
  lid.rotation.x = LID_OPEN;
  lid.add(put(slab(w, lh, 1.05, 0.42, 0.12), aluminium, 0, lh / 2, -0.21));
  lid.add(
    put(
      plate(w - 0.22, lh - 0.22, 0.95),
      new MeshBasicMaterial({ color: "#070708", toneMapped: false }),
      0,
      lh / 2,
      0.015,
    ),
  );
  const face = display();
  lid.add(put(plate(sw, sh, 0.55), face, 0, lh / 2, 0.04));
  const hinge = put(new CylinderGeometry(0.36, 0.36, 24, 16), black, 0, 0.12, -0.12);
  hinge.rotation.z = Math.PI / 2;
  lid.add(hinge);
  all.add(lid);
  // Turn around the middle of the machine instead of its base.
  all.position.set(0, -10.2, 4);
  const pivot = new Group();
  pivot.add(all);
  return device(pivot, face, lid);
}
