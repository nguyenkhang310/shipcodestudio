/** Container ship, after the one in the logo. The bow points along +x. */
import {
  BoxGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  RepeatWrapping,
  Shape,
  SRGBColorSpace,
} from "three";
import { clamp } from "@/components/studio/scene";

const BEAM = 3.3;
const HULL_HEIGHT = 4.3;

function deckOutline() {
  const shape = new Shape();
  shape.moveTo(-15.5, -BEAM * 0.86);
  shape.lineTo(-15.5, BEAM * 0.86);
  shape.quadraticCurveTo(-15, BEAM, -13.4, BEAM);
  shape.lineTo(7, BEAM);
  shape.quadraticCurveTo(12.6, BEAM * 0.92, 17, 0);
  shape.quadraticCurveTo(12.6, -BEAM * 0.92, 7, -BEAM);
  shape.lineTo(-13.4, -BEAM);
  shape.quadraticCurveTo(-15, -BEAM, -15.5, -BEAM * 0.86);
  return shape;
}

/** Hull narrows towards the keel and the bow leans forward. */
function flare(x: number, y: number, z: number): [number, number] {
  const t = clamp(y / HULL_HEIGHT);
  const bow = clamp((x - 5) / 12);
  return [x - (1 - t) * 3.4 * bow, z * (0.7 + 0.3 * Math.pow(t, 0.7))];
}

/** One horizontal band of the hull. */
function band(from: number, to: number, color: string) {
  const geometry = new ExtrudeGeometry(deckOutline(), {
    depth: to - from,
    bevelEnabled: false,
    steps: 3,
    curveSegments: 14,
  });
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, from, 0);
  const { position } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const [x, z] = flare(position.getX(i), position.getY(i), position.getZ(i));
    position.setX(i, x);
    position.setZ(i, z);
  }
  geometry.computeVertexNormals();
  return new Mesh(
    geometry,
    new MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.05 }),
  );
}

function canvasTexture(
  width: number,
  height: number,
  draw: (g: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Vertical ribs of a steel container, tinted by the material colour. */
const ribs = () => {
  const texture = canvasTexture(256, 64, (g) => {
    for (let x = 0; x < 256; x += 16) {
      const shade = g.createLinearGradient(x, 0, x + 16, 0);
      shade.addColorStop(0, "#ffffff");
      shade.addColorStop(0.42, "#ffffff");
      shade.addColorStop(0.56, "#a9a9a9");
      shade.addColorStop(0.86, "#c9c9c9");
      shade.addColorStop(1, "#ffffff");
      g.fillStyle = shade;
      g.fillRect(x, 0, 16, 64);
    }
    g.fillStyle = "#b5b5b5";
    g.fillRect(0, 0, 256, 4);
    g.fillRect(0, 60, 256, 4);
  });
  texture.wrapS = RepeatWrapping;
  return texture;
};

const DISPLAY = 'italic 800 1px "ShipCODE Display", Arial';
const font = (size: number) => DISPLAY.replace("1px", `${size}px`);

const COLORS = ["#f47a12", "#1f5ba6", "#e6ebf2", "#17407d", "#c3cede", "#2a6cb8"];
const SIZE = { x: 3.7, y: 1.62, z: 1.95 };
const BAYS = 4;
const ROWS = 3;
const TIERS = 3;

interface Cargo {
  mesh: Mesh;
  bay: number;
  /** Share of the step that passes before this container starts to fall. */
  delay: number;
  y: number;
  spin: number;
}

/** Falls, hits, then bounces twice. */
function drop(t: number) {
  const n = 7.5625;
  const d = 2.75;
  if (t < 1 / d) return n * t * t;
  if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
  if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
  return n * (t -= 2.625 / d) * t + 0.984375;
}

export function buildShip(labels: string[]) {
  const ship = new Group();
  const hull = [
    band(-1.2, 0.75, "#c04a12"),
    band(0.75, 3.55, "#143067"),
    band(3.55, HULL_HEIGHT, "#ffffff"),
  ];
  ship.add(...hull);
  const deck = new Mesh(
    new BoxGeometry(22, 0.2, BEAM * 1.86),
    new MeshStandardMaterial({ color: "#6d7686", roughness: 0.8 }),
  );
  deck.position.set(-3.4, HULL_HEIGHT + 0.02, 0);
  ship.add(deck);

  // Name and mark painted on both sides.
  const name = canvasTexture(1024, 192, (g) => {
    g.textBaseline = "middle";
    g.font = font(150);
    g.fillStyle = "#fff";
    g.fillText("Ship", 20, 104);
    const width = g.measureText("Ship").width;
    g.fillStyle = "#ff9a3c";
    g.fillText("CODE", 26 + width, 104);
  });
  const mark = canvasTexture(256, 192, (g) => {
    g.strokeStyle = "#ffb35c";
    g.lineWidth = 20;
    g.lineCap = g.lineJoin = "round";
    g.stroke(new Path2D("M78 50 L30 96 L78 142 M150 40 L108 152 M178 50 L226 96 L178 142"));
  });
  for (const side of [1, -1]) {
    const paint = (map: CanvasTexture, width: number, height: number, x: number) => {
      const decal = new Mesh(
        new PlaneGeometry(width, height),
        new MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
      );
      decal.position.set(x, 2.2, side * (BEAM * 0.925 + 0.06));
      decal.rotation.set(side * 0.105, side > 0 ? 0 : Math.PI, 0);
      ship.add(decal);
    };
    paint(name, 10.6, 1.99, -7);
    paint(mark, 2.4, 1.8, 3.6);
  }

  // Bridge, funnel and mast at the stern.
  const white = new MeshStandardMaterial({ color: "#ffffff", roughness: 0.5 });
  const glass = new MeshStandardMaterial({ color: "#0d2a5c", roughness: 0.15, metalness: 0.4 });
  const orange = new MeshStandardMaterial({ color: "#f4611a", roughness: 0.5 });
  const box = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    material: MeshStandardMaterial,
    z = 0,
  ) => {
    const mesh = new Mesh(new BoxGeometry(w, h, d), material);
    mesh.position.set(x, HULL_HEIGHT + y, z);
    ship.add(mesh);
    return mesh;
  };
  box(2.7, 5.2, 5, -12.6, 2.6, white);
  for (const y of [1.2, 2.4, 3.6]) box(2.74, 0.42, 4.2, -12.6, y, glass);
  box(2.4, 1.15, 6.9, -12.5, 5.7, white);
  box(2.44, 0.55, 6.5, -12.42, 5.8, glass);
  box(1.4, 2.3, 1.7, -14.4, 6.1, orange);
  box(1.44, 0.5, 1.74, -14.4, 6.5, white);
  const mast = new Mesh(new CylinderGeometry(0.07, 0.1, 3.4, 8), white);
  mast.position.set(-12.3, HULL_HEIGHT + 7.8, 0);
  ship.add(mast);
  const radar = box(0.16, 0.22, 2.2, -12.3, 8.6, orange);
  const foremast = new Mesh(new CylinderGeometry(0.06, 0.1, 2.6, 8), white);
  foremast.position.set(13.6, HULL_HEIGHT + 1.3, 0);
  ship.add(foremast);

  // Cargo: each working step loads one bay.
  const geometry = new BoxGeometry(SIZE.x, SIZE.y, SIZE.z);
  const texture = ribs();
  const steel = COLORS.map(
    (color) =>
      new MeshStandardMaterial({
        color,
        map: texture,
        bumpMap: texture,
        bumpScale: 1.2,
        roughness: 0.48,
      }),
  );
  const cargo: Cargo[] = [];
  for (let bay = 0; bay < BAYS; bay++) {
    for (let tier = 0; tier < TIERS; tier++) {
      for (let row = 0; row < ROWS; row++) {
        const labelled = row === ROWS - 1 && tier === 1;
        const tint = COLORS[(bay * 5 + tier * 2 + row * 3) % COLORS.length];
        const material = steel[COLORS.indexOf(tint)];
        let faces: MeshStandardMaterial | MeshStandardMaterial[] = material;
        if (labelled) {
          const plate = canvasTexture(768, 336, (g) => {
            g.fillStyle = "#ffffff";
            g.fillRect(0, 0, 768, 336);
            g.fillStyle = "#f47a12";
            g.fillRect(0, 0, 768, 26);
            g.fillRect(0, 310, 768, 26);
            g.fillStyle = "#0a1a3c";
            g.textBaseline = "middle";
            g.textAlign = "center";
            g.font = font(132);
            g.fillText(labels[bay], 384, 176, 700);
          });
          const front = new MeshStandardMaterial({ map: plate, roughness: 0.5 });
          faces = [material, material, material, material, front, front];
        }
        const mesh = new Mesh(geometry, faces);
        const x = 6.9 - bay * (SIZE.x + 0.28);
        const z = (row - 1) * (SIZE.z + 0.06);
        const y = HULL_HEIGHT + 0.14 + SIZE.y / 2 + tier * (SIZE.y + 0.04);
        mesh.position.set(x, y, z);
        ship.add(mesh);
        cargo.push({
          mesh,
          bay,
          y,
          delay: (tier * ROWS + ((row + bay) % ROWS)) / (TIERS * ROWS),
          spin: ((bay * 7 + tier * 5 + row * 3) % 5) * 0.14 - 0.28,
        });
      }
    }
  }

  return {
    group: ship,
    /**
     * Loads the deck. `loaded` counts bays: 1.5 means the first bay is on
     * board and half of the second has landed.
     */
    load(loaded: number, time: number) {
      let weight = 0;
      for (const item of cargo) {
        const t = clamp((loaded - item.bay) * 1.5 - item.delay * 0.62, 0, 1);
        const fallen = drop(t);
        item.mesh.visible = t > 0;
        item.mesh.position.y = item.y + (1 - fallen) * 26;
        const loose = 1 - t;
        item.mesh.rotation.set(item.spin * loose * 2, item.spin * loose * 3.4, 0);
        if (t > 0.36 && t < 0.62) weight += 1 - Math.abs(t - 0.45) * 5;
      }
      ship.position.y = Math.sin(time * 1.1) * 0.16 - clamp(weight, 0, 2) * 0.16;
      ship.rotation.z = Math.sin(time * 0.8) * 0.012;
      ship.rotation.x = Math.sin(time * 0.95 + 1) * 0.02;
      radar.rotation.y = time * 2.2;
    },
  };
}

export const degrees = MathUtils.degToRad;
export const navy = new Color("#0c2354");
