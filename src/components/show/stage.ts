/**
 * Draws the opening show: the logo at first light, the ship that loads one bay per
 * working step, then each product on real devices. Loaded on demand because it
 * carries three.js.
 */
import {
  ACESFilmicToneMapping,
  AmbientLight,
  CanvasTexture,
  DirectionalLight,
  Group,
  HemisphereLight,
  LinearFilter,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  NoColorSpace,
  NoToneMapping,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  TextureLoader,
  Vector3,
  VideoTexture,
  WebGLRenderer,
  type Texture,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { clamp } from "@/components/studio/scene";
import { showcase } from "@/lib/showcase";
import { buildBackdrop } from "./backdrop";
import {
  laptop,
  LID_CLOSED,
  LID_OPEN,
  phone,
  phoneLights,
  type Device,
} from "./devices";
import { buildLogo } from "./logo";
import { buildSea, buildSky, buildStreaks } from "./sea";
import { buildShip, degrees } from "./ship";
import { HERO, PRODUCT, PRODUCTS, STEP, STEPS, VOYAGE_END } from "./timeline";

const lerp = MathUtils.lerp;
const smooth = (t: number) => t * t * (3 - 2 * t);
/** Progress of `value` between two points, from 0 to 1. */
const part = (value: number, from: number, to: number) =>
  clamp((value - from) / (to - from));
const out = (t: number) => 1 - Math.pow(1 - t, 3);
const into = (t: number) => t * t * t;
/** Overshoots a little before it rests. */
const punch = (t: number) => {
  const c = 1.45;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};
const pause = () => new Promise((resolve) => setTimeout(resolve));

/** Upright screens: where the picture may be, as shares of the height. */
export interface Room {
  /** Below the site header. */
  top: number;
  /** Above the headline. */
  hero: number;
  /** Above the tallest product text. */
  product: number;
}

export interface Stage {
  /** Scroll position in screens, see `timeline.ts`. */
  setPosition(value: number): void;
  setPointer(x: number, y: number): void;
  setRunning(running: boolean): void;
  resize(room: Room): void;
  dispose(): void;
}

interface StageOptions {
  canvas: HTMLCanvasElement;
  labels: string[];
  room: Room;
  /** Plays the logo's landing; skipped when a still logo was already shown. */
  intro: boolean;
  onReady(): void;
  onLost(): void;
}

interface CameraKey {
  at: number;
  azimuth: number;
  elevation: number;
  distance: number;
  target: [number, number, number];
}

const stepAt = (index: number) => HERO + STEP * (index + 0.5);
const VIEWS: CameraKey[] = [
  { at: 0, azimuth: 0, elevation: 0, distance: 72, target: [0, 7, 0] },
  { at: HERO * 0.36, azimuth: 0, elevation: 0, distance: 66, target: [0, 7, 0] },
  { at: stepAt(0) - 0.12, azimuth: 50, elevation: 9, distance: 55, target: [1, 5, 0] },
  { at: stepAt(0) + 0.14, azimuth: 42, elevation: 11, distance: 55, target: [1, 5, 0] },
  { at: stepAt(1) - 0.12, azimuth: 14, elevation: 13, distance: 64, target: [0, 5, 0] },
  { at: stepAt(1) + 0.14, azimuth: 4, elevation: 15, distance: 63, target: [0, 5, 0] },
  { at: stepAt(2) - 0.12, azimuth: -34, elevation: 28, distance: 60, target: [0, 5, 0] },
  { at: stepAt(2) + 0.14, azimuth: -42, elevation: 30, distance: 59, target: [0, 5, 0] },
  { at: stepAt(3) - 0.12, azimuth: -58, elevation: 12, distance: 57, target: [0, 6, 0] },
  { at: VOYAGE_END, azimuth: -70, elevation: 9, distance: 58, target: [5, 6, 0] },
];

/** Where a device rests, relative to the middle of the group. */
interface Pose {
  x: number;
  y: number;
  z: number;
  ry: number;
  rz: number;
}
const TRIO: Pose[] = [
  { x: 0, y: 0.5, z: 6, ry: 0, rz: 0 },
  { x: -11.4, y: -0.5, z: -5, ry: 0.36, rz: 0 },
  { x: 11.4, y: -0.5, z: -5, ry: -0.36, rz: 0 },
];

export async function createStage({
  canvas,
  labels,
  room: firstRoom,
  intro,
  onReady,
  onLost,
}: StageOptions): Promise<Stage> {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.autoClear = false;
  const parent = canvas.parentElement!;
  const touch = matchMedia("(pointer: coarse)").matches;
  let ratio = Math.min(devicePixelRatio, touch ? 1.75 : 2);

  let room = firstRoom;

  const studio = new RoomEnvironment();
  const environment = new PMREMGenerator(renderer).fromScene(studio, 0.03).texture;

  /* ---- Sunrise, logo and ship ---- */
  const sea = new Scene();
  sea.environment = environment;
  sea.environmentIntensity = 0.42;
  const seaCamera = new PerspectiveCamera(35, 1, 1, 700);
  const sky = buildSky();
  const water = buildSea();
  const streaks = buildStreaks(touch ? 12 : 18);
  const key = new DirectionalLight("#fff4e2", 2.1);
  const back = new DirectionalLight("#ffab5e", 1.6);
  sea.add(
    sky.mesh,
    water.group,
    streaks.mesh,
    key,
    key.target,
    back,
    new HemisphereLight("#a9c1ec", "#10254f", 1.15),
  );
  const [logo] = await Promise.all([
    buildLogo(),
    document.fonts.load('italic 800 48px "ShipCODE Display"', "Bàn giao LẬP"),
  ]);
  sea.add(logo.root);
  await pause();
  const ship = buildShip(labels);
  sea.add(ship.group);
  await pause();

  /* ---- Products ---- */
  const products = new Scene();
  products.environment = environment;
  products.environmentIntensity = 0.85;
  const productCamera = new PerspectiveCamera(24, 1, 1, 500);
  productCamera.position.z = 100;
  const backdrop = buildBackdrop();
  const front = new DirectionalLight("#ffffff", 1.7);
  front.position.set(-30, 50, 60);
  const warm = new DirectionalLight("#ffc48a", 1.2);
  warm.position.set(50, 10, -30);
  const machine = laptop();
  const lamps = phoneLights(renderer);
  const phones = [phone(lamps), phone(lamps), phone(lamps)];
  const holder = new Group();
  const shadow = buildShadow();
  holder.add(shadow, machine.model, ...phones.map((item) => item.model));
  products.add(backdrop.mesh, front, warm, new AmbientLight("#fff", 0.15), holder);

  /* ---- Demo clips ---- */
  const films = new Map<string, { texture: Texture; video?: HTMLVideoElement }>();
  const load = (source: string) => {
    if (films.has(source)) return;
    if (/\.(webp|jpg|png)$/.test(source)) {
      const texture = new TextureLoader().load(source);
      texture.colorSpace = NoColorSpace;
      texture.anisotropy = 8;
      films.set(source, { texture });
      return;
    }
    const video = document.createElement("video");
    Object.assign(video, { muted: true, loop: true, playsInline: true });
    video.preload = "auto";
    video.src = source;
    video.load();
    const texture = new VideoTexture(video);
    texture.colorSpace = NoColorSpace;
    texture.minFilter = LinearFilter;
    films.set(source, { texture, video });
  };
  let playing = -1;
  let styled = -1;
  const prepare = (index: number) =>
    showcase[index]?.screens.forEach((screen) => load(screen));
  const play = (index: number) => {
    if (playing === index) return;
    playing = index;
    const wanted = new Set(showcase[index]?.screens);
    films.forEach(({ video }, source) => {
      if (!video) return;
      if (wanted.has(source)) video.play().catch(() => {});
      else video.pause();
    });
  };
  const picture = (index: number, screen: number) => {
    const film = films.get(showcase[index].screens[screen]);
    if (film?.video && film.video.readyState < 2) return null;
    return film?.texture ?? null;
  };

  /* ---- Frame state ---- */
  let width = 1;
  let height = 1;
  let upright = false;
  let wanted = 0;
  let position = 0;
  let velocity = 0;
  let running = false;
  let frame = 0;
  let last = 0;
  let clock = 0;
  let landing = intro ? 0 : 10;
  const pointer = { x: 0, y: 0, toX: 0, toY: 0 };

  function resize() {
    width = parent.clientWidth;
    height = parent.clientHeight;
    upright = width / height < 0.95;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    for (const camera of [seaCamera, productCamera])
      camera.aspect = width / height;
    sky.uniforms.aspect.value = backdrop.uniforms.aspect.value = width / height;
  }

  /** Moves the picture by a share of the screen without changing perspective. */
  function shift(camera: PerspectiveCamera, x: number, y: number) {
    camera.setViewOffset(width, height, -x * width, y * height, width, height);
  }

  const place = new Vector3();
  const aim = new Vector3();
  const heading = new Vector3();
  const sunSpot = new Vector3();

  function frameSea(value: number, delta: number) {
    const time = clock;
    // Camera path.
    let next = VIEWS.findIndex((view) => view.at > value);
    if (next < 1) next = VIEWS.length - 1;
    const [a, b] = [VIEWS[next - 1], VIEWS[next]];
    const t = smooth(part(value, a.at, b.at));
    const azimuth = degrees(lerp(a.azimuth, b.azimuth, t));
    const elevation = degrees(lerp(a.elevation, b.elevation, t));
    const arrive = smooth(part(value, HERO * 0.4, HERO * 1.05));
    const reach =
      lerp(a.distance, b.distance, t) * lerp(1, upright ? 1.5 : 1, arrive);
    aim.set(
      lerp(a.target[0], b.target[0], t),
      lerp(a.target[1], b.target[1], t),
      lerp(a.target[2], b.target[2], t),
    );
    place.set(
      Math.sin(azimuth) * Math.cos(elevation),
      Math.sin(elevation),
      Math.cos(azimuth) * Math.cos(elevation),
    );
    seaCamera.position.copy(aim).addScaledVector(place, reach);
    seaCamera.position.x += pointer.x * 1.4;
    seaCamera.position.y += pointer.y * -0.7 + Math.sin(time * 0.7) * 0.14;
    seaCamera.lookAt(aim);
    const horizonDrop = upright ? -0.05 : -0.15;
    shift(
      seaCamera,
      lerp(0, upright ? 0 : 0.225, arrive),
      lerp(horizonDrop, upright ? 0.2 : -0.05, arrive),
    );
    seaCamera.updateMatrixWorld();

    // The logo's sun becomes the sun over the sea.
    const facing = azimuth + Math.PI - 0.2 * arrive;
    heading.set(Math.sin(facing), lerp(0.05, 0.016, arrive), Math.cos(facing));
    heading.normalize();
    water.uniforms.sunDir.value.copy(heading);
    if (arrive < 1) logo.heart.getWorldPosition(sunSpot).project(seaCamera);
    const rise = smooth(part(value, HERO * 0.7, HERO * 1.2));
    aim.copy(seaCamera.position).addScaledVector(heading, 300).project(seaCamera);
    sky.uniforms.sun.value.set(
      lerp(sunSpot.x, aim.x, arrive),
      lerp(sunSpot.y, aim.y, arrive),
    );
    sky.uniforms.disc.value = rise * (upright ? 0.05 : 0.07);
    heading.y = 0;
    aim.copy(seaCamera.position).addScaledVector(heading, 400);
    aim.y = 0;
    sky.uniforms.horizon.value = aim.project(seaCamera).y;
    sky.uniforms.time.value = time;
    water.uniforms.time.value = time;

    // Light follows the camera, so the side in view is always bright.
    key.position.copy(seaCamera.position).setY(48);
    key.position.x += Math.cos(azimuth) * -26;
    key.position.z += Math.sin(azimuth) * 26;
    back.position.set(Math.sin(facing) * 60, 26, Math.cos(facing) * 60);

    // Ship enters from the left, then leaves at full speed at the end.
    const entered = out(part(value, HERO * 0.45, HERO * 1.05));
    const away = into(part(value, VOYAGE_END - 0.3, VOYAGE_END + 0.1));
    ship.group.visible = entered > 0;
    ship.group.position.x = lerp(-95, 0, entered) + away * 30;
    const speed = 8 + arrive * 9 + away * 26 + Math.min(20, velocity * 9);
    water.uniforms.drift.value += delta * speed;
    water.uniforms.wake.value = smooth(entered) * arrive;
    const loaded = clamp((value - HERO) / STEP + 0.12, 0, STEPS);
    ship.load(loaded, time);

    streaks.mesh.visible = value < HERO * 1.25;
    streaks.update(delta, 18 + Math.min(110, velocity * 60));

    frameLogo(value);
  }

  function frameLogo(value: number) {
    const { root, pieces } = logo;
    const burst = part(value, HERO * 0.2, HERO * 0.76);
    root.visible = burst < 1;
    if (!root.visible) return;
    const reach = 72;
    const seen = 2 * reach * Math.tan(degrees(17.5));
    const wide = seen * (width / height);
    const free = room.hero - room.top;
    const tall = upright ? free * 0.94 : Math.min(0.68, free * 0.96);
    const size = Math.min(
      (wide * (upright ? 0.95 : 0.62)) / logo.width,
      (seen * tall) / logo.height,
    );
    // Centre of the free space; the camera itself sits lower, see `horizonDrop`.
    const lift = seen * ((upright ? 0.55 : 0.654) - (room.top + room.hero) / 2);
    root.scale.setScalar(size);
    root.position.y = 7 + lift;
    const lean = smooth(part(value, 0, HERO * 0.45));
    root.rotation.set(
      pointer.y * 0.09 - lean * 0.05,
      Math.sin(clock * 0.55) * 0.05 - 0.05 + pointer.x * 0.22 - lean * 0.3,
      0,
    );
    const fly = burst * burst;
    const gone = 1 - smooth(part(burst, 0.3, 0.74));
    // A band of light crosses the logo once it is complete, then now and then.
    const beam = landing < 1.5 ? -1 : ((landing - 1.5) % 9) * 1.1 - 0.4;
    const arrive = (from: number, to: number) =>
      1 - Math.pow(1 - part(landing, from, to), 4);
    for (const { group, kind, front, setOpacity, setSheen } of pieces) {
      // Nearer pieces are drawn smaller, so from the front the artwork is exact.
      const shrink = 1 - (front * size) / reach;
      group.scale.setScalar(shrink);
      group.position.set(0, (lift * (shrink - 1)) / size, 0);
      const { position: at } = group;
      let shown = 1;
      if (kind === "sun") {
        shown = arrive(0, 1);
        at.y -= (1 - shown) * 46 + fly * 130;
        at.z -= fly * 160;
      } else if (kind === "lines") {
        shown = arrive(0.75, 1.5);
        at.x -= (1 - shown) * 90 - fly * 60;
        at.z += fly * 60;
      } else if (kind === "boat") {
        shown = arrive(0.2, 1.25);
        at.x -= (1 - shown) * 120 - fly * 210;
        at.y += Math.sin(clock * 1.1) * 0.5 * shown;
        at.z += fly * 70;
      } else if (kind === "tag") {
        shown = arrive(1.05, 1.7);
        at.y -= (1 - shown) * 12 + fly * 90;
        at.z += fly * 150;
      } else {
        const upper = kind === "ship";
        shown = upper ? arrive(0.4, 1.3) : arrive(0.58, 1.45);
        at.z += (1 - shown) * 130 + fly * (upper ? 230 : 290);
        at.x += fly * (upper ? -46 : 40);
        at.y += fly * (upper ? 52 : -30);
        setSheen(beam);
      }
      setOpacity(Math.min(1, shown * 1.15) * gone);
    }
  }

  function frameProducts(step: number) {
    // `step` counts products: 1.5 is the middle of the second one.
    const edge = Math.round(step);
    const sweeping = part(step, edge - 0.17, edge + 0.07);
    const moving = edge < PRODUCTS && step > edge - 0.17 && step < edge + 0.07;
    const { uniforms } = backdrop;
    const shown = clamp(Math.floor(step), 0, PRODUCTS - 1);
    uniforms.from.value = moving ? edge - 1 : shown;
    uniforms.to.value = moving ? edge : shown;
    uniforms.sweep.value = moving ? smooth(sweeping) : 1;
    uniforms.time.value = clock;
    uniforms.upright.value = upright ? 1 : 0;

    const seen = 2 * 100 * Math.tan(degrees(12));
    const wide = seen * (width / height);
    const cx = upright ? wide * 0.02 : wide * 0.2;
    const cy = seen * (upright ? 0.5 - (room.top + room.product) / 2 : -0.015);
    const unit = upright
      ? Math.min((wide * 0.82) / 33, (seen * (room.product - room.top) * 0.9) / 23)
      : Math.min((wide * 0.44) / 33, (seen * 0.68) / 22);
    uniforms.center.value.set(cx / seen, cy / seen);
    uniforms.size.value = (unit * 12.6) / seen;

    holder.position.set(cx, cy, 0);
    holder.scale.setScalar(unit);
    holder.rotation.set(pointer.y * 0.1, pointer.x * 0.16, 0);

    const local = step - shown;
    uniforms.settle.value = local;
    const enter = part(local, shown === 0 ? -0.04 : 0, 0.36);
    const leave = shown < PRODUCTS - 1 ? into(part(local, 0.74, 0.98)) : 0;
    const drift = local - 0.55;
    if (styled !== shown) {
      styled = shown;
      phones.forEach((item) => item.style(showcase[shown].phone));
    }
    const far = (seen / unit) * 1.1;
    // Devices rise from below, or on upright screens, where the text is below
    // them, come in from the right.
    const rise = upright ? 0 : far;
    const slide = upright ? (wide / unit) * 1.25 : 0;
    const visible = step > -0.04;
    holder.visible = visible;
    if (!visible) return;
    const bob = (offset: number) => Math.sin(clock * 0.9 + offset) * 0.22;

    if (shown === 0) {
      machine.model.visible = shadow.visible = false;
      phones.forEach((item, i) => {
        const pose = TRIO[i];
        const t = part(enter, i * 0.14, 0.72 + i * 0.14);
        const e = punch(t);
        const side = i === 1 ? -1 : 1;
        // The group stands right of the camera. Undo that perspective, so the
        // three phones look even, as if seen from straight ahead.
        const depth = 1 - (unit * pose.z) / 100;
        const even = ((cx + unit * pose.x) * depth - cx) / unit;
        item.model.visible = t > 0;
        item.model.scale.setScalar(1.42);
        item.model.position.set(
          even * lerp(0.2, 1, e) + (1 - out(t)) * slide + leave * side * 5,
          pose.y - (1 - out(t)) * rise + bob(i * 2) + leave * far * (1.2 + i * 0.2),
          pose.z + (1 - t) * 24,
        );
        item.model.rotation.set(
          (1 - out(t)) * 1.1,
          pose.ry - Math.atan(cx / 100) + (1 - out(t)) * side * Math.PI * 2 + drift * 0.4 + leave * side * 2.4,
          pose.rz,
        );
        item.show(picture(0, i));
        item.sheen(local * 3 - 0.5);
      });
      return;
    }
    const mirrored = shown === 2 ? -1 : 1;
    phones.forEach((item, i) => {
      item.model.visible = i === 0;
    });
    const turn = out(part(enter, 0, 0.9));
    machine.model.visible = shadow.visible = enter > 0;
    machine.model.scale.setScalar(1);
    machine.model.position.set(
      -1.2 * mirrored + (1 - turn) * slide + leave * far * 0.5,
      1.4 - (1 - turn) * rise + bob(0) * 0.7 + leave * far * 1.35,
      0,
    );
    machine.model.rotation.set(
      0.13 + (1 - turn) * 0.9 - leave * 0.4,
      -0.36 * mirrored + (1 - turn) * Math.PI * 1.9 * mirrored + drift * 0.42 - leave * 2.6 * mirrored,
      (1 - turn) * 0.3,
    );
    const lid = out(part(enter, 0.42, 1)) * (1 - part(local, 0.78, 0.94) * (shown < PRODUCTS - 1 ? 1 : 0));
    if (machine.lid) machine.lid.rotation.x = lerp(LID_CLOSED, LID_OPEN, lid);
    machine.show(picture(shown, 0));
    machine.sheen(local * 3 - 0.6);
    shadow.position.set(machine.model.position.x, -10.4, 3);
    (shadow.material as MeshBasicMaterial).opacity = turn * (1 - leave);

    const [handset] = phones;
    const t = part(enter, 0.3, 1);
    handset.model.scale.setScalar(0.98);
    handset.model.position.set(
      mirrored * 11.8 + (1 - punch(t)) * far * 0.9 + leave * far * 0.3,
      -3 + (1 - out(t)) * 10 + bob(3) + leave * far * 1.7,
      13,
    );
    handset.model.rotation.set(
      0.03,
      mirrored * (-0.42 - (1 - out(t)) * Math.PI * 1.7 + leave * 2.2) + drift * 0.5,
      mirrored * -0.05,
    );
    handset.model.visible = t > 0;
    handset.show(picture(shown, 1));
    handset.sheen(local * 3 - 0.8);
  }

  /* ---- Loop ---- */
  let slow = 0;
  let measured = 0;
  function tick(now: number) {
    if (!running) return;
    frame = requestAnimationFrame(tick);
    const elapsed = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    const delta = Math.min(elapsed, 0.05);
    clock += delta;
    landing += delta;
    const before = position;
    position += (wanted - position) * (1 - Math.exp(-delta * 11));
    if (Math.abs(wanted - position) < 0.0004) position = wanted;
    velocity += (Math.abs(position - before) / delta - velocity) * 0.18;
    pointer.x += (pointer.toX - pointer.x) * 0.07;
    pointer.y += (pointer.toY - pointer.y) * 0.07;
    draw(delta);
    // Slow devices get fewer pixels rather than fewer frames.
    if (elapsed < 0.2) {
      measured++;
      if (elapsed > 0.0225) slow++;
    }
    if (measured === 50) {
      if (slow > 22 && ratio > 1) {
        ratio = Math.max(1, ratio - 0.35);
        resize();
      }
      slow = measured = 0;
    }
  }

  function draw(delta: number) {
    const step = (position - VOYAGE_END) / PRODUCT;
    renderer.clear();
    if (step < 0.08) {
      renderer.toneMapping = NoToneMapping;
      frameSea(position, delta);
      renderer.render(sea, seaCamera);
    }
    if (position > HERO * 0.7) prepare(0);
    if (step > -0.18) {
      renderer.clearDepth();
      renderer.toneMapping = ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      frameProducts(step);
      productCamera.updateProjectionMatrix();
      renderer.render(products, productCamera);
      const shown = clamp(Math.floor(step), 0, PRODUCTS - 1);
      prepare(shown);
      prepare(shown + 1);
      play(shown);
    } else play(-1);
  }

  const lost = (event: Event) => {
    event.preventDefault();
    onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);
  resize();
  // Compile both worlds now; doing it on the first scroll would drop frames.
  holder.visible = true;
  await Promise.all([
    renderer.compileAsync(sea, seaCamera),
    (async () => {
      renderer.toneMapping = ACESFilmicToneMapping;
      await renderer.compileAsync(products, productCamera);
    })(),
  ]);
  onReady();
  // Clips are ready before someone cuts straight to a product. Phones fetch
  // only the first product early; the rest follow while scrolling.
  const early = setTimeout(
    () => showcase.forEach((_, index) => (index && touch) || prepare(index)),
    1200,
  );

  return {
    setPosition: (value) => {
      wanted = value;
      // A cut to another place must not replay everything between.
      if (Math.abs(wanted - position) > 1.5) position = wanted;
    },
    setPointer: (x, y) => {
      pointer.toX = x;
      pointer.toY = y;
    },
    setRunning: (value) => {
      if (value === running) return;
      running = value;
      if (value) {
        last = 0;
        // Arriving from another section must not replay everything between.
        if (Math.abs(wanted - position) > 1.5) position = wanted;
        frame = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frame);
        play(-1);
      }
    },
    resize: (next) => {
      room = next;
      resize();
    },
    dispose: () => {
      running = false;
      clearTimeout(early);
      cancelAnimationFrame(frame);
      canvas.removeEventListener("webglcontextlost", lost);
      films.forEach(({ video, texture }) => {
        if (video) {
          video.pause();
          video.removeAttribute("src");
          video.load();
        }
        texture.dispose();
      });
      for (const scene of [sea, products])
        scene.traverse((item) => {
          if (!(item instanceof Mesh)) return;
          item.geometry.dispose();
          for (const material of [item.material].flat()) {
            material.map?.dispose?.();
            material.dispose();
          }
        });
      environment.dispose();
      lamps.dispose();
      renderer.dispose();
    },
  };
}

/** Soft shadow on the ground below the laptop. */
function buildShadow() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const g = canvas.getContext("2d")!;
  const fade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, "rgba(20,8,0,.6)");
  fade.addColorStop(0.45, "rgba(20,8,0,.26)");
  fade.addColorStop(1, "rgba(20,8,0,0)");
  g.fillStyle = fade;
  g.fillRect(0, 0, 128, 128);
  const mesh = new Mesh(
    new PlaneGeometry(46, 30),
    new MeshBasicMaterial({
      map: new CanvasTexture(canvas),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  mesh.rotation.x = -Math.PI / 2 + 0.2;
  return mesh;
}
