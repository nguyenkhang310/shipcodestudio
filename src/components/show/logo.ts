/**
 * The ShipCODE logo as solid pieces. Every front face shows the pixels of the
 * original artwork (`logo shipcode xóa phông.png`); only the sides are new.
 * The four pictures share one frame, so stacked flat they give the original.
 */
import {
  AddEquation,
  BufferGeometry,
  Color,
  CustomBlending,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  NoColorSpace,
  Object3D,
  OneFactor,
  OneMinusSrcAlphaFactor,
  Path,
  ShaderMaterial,
  Shape,
  TextureLoader,
  type Texture,
} from "three";
import back from "@/assets/logo/back.webp";
import face from "@/assets/logo/face.webp";
import outlines from "@/assets/logo/outlines.json";
import plate from "@/assets/logo/plate.webp";
import ship from "@/assets/logo/ship.webp";

/** Drawing units per pixel of the artwork. */
const UNIT = 0.2;
const { w: W, h: H } = outlines;
const px = (x: number) => (x - W / 2) * UNIT;
const py = (y: number) => (H / 2 - y) * UNIT;

interface Outline {
  o: number[][];
  h: number[][][];
}

const premultiplied = {
  transparent: true,
  toneMapped: false,
  blending: CustomBlending,
  blendEquation: AddEquation,
  blendSrc: OneFactor,
  blendDst: OneMinusSrcAlphaFactor,
} as const;

/** Shows the artwork as it is, with an optional band of light passing over. */
const picture = (map: Texture, depthWrite: boolean) =>
  new ShaderMaterial({
    ...premultiplied,
    depthWrite,
    uniforms: { map: { value: map }, opacity: { value: 1 }, sheen: { value: -1 } },
    vertexShader:
      "varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `varying vec2 u; uniform sampler2D map; uniform float opacity,sheen;
      void main(){
        vec4 c=texture2D(map,u);
        float band=smoothstep(.09,0.,abs(u.x+u.y*.3-sheen));
        c.rgb+=band*c.a*.32;
        gl_FragColor=c*opacity;
      }`,
  });

const side = (color: string) =>
  new ShaderMaterial({
    ...premultiplied,
    uniforms: { color: { value: new Color(color).convertLinearToSRGB() }, opacity: { value: 1 } },
    vertexShader:
      "varying vec3 n; void main(){ n=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `varying vec3 n; uniform vec3 color; uniform float opacity;
      void main(){ float l=.62+.5*max(dot(normalize(n),normalize(vec3(-.35,.8,.45))),0.); gl_FragColor=vec4(color*l,1.)*opacity; }`,
  });

/** Texture coordinates follow the place in the artwork. */
function mapToArtwork(geometry: BufferGeometry) {
  const { position } = geometry.attributes;
  const uv: number[] = [];
  for (let i = 0; i < position.count; i++)
    uv.push(position.getX(i) / (W * UNIT) + 0.5, position.getY(i) / (H * UNIT) + 0.5);
  geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  return geometry;
}

function solid(parts: Outline[], front: number, depth: number) {
  const trace = <T extends Path>(path: T, points: number[][]) => {
    points.forEach(([x, y], i) =>
      i ? path.lineTo(px(x), py(y)) : path.moveTo(px(x), py(y)),
    );
    path.closePath();
    return path;
  };
  const shapes = parts.map(({ o, h }) => {
    const shape = trace(new Shape(), o);
    shape.holes = h.map((hole) => trace(new Path(), hole));
    return shape;
  });
  const geometry = new ExtrudeGeometry(shapes, { depth, bevelEnabled: false });
  geometry.translate(0, 0, front - depth);
  return mapToArtwork(geometry);
}

/** Flat cut-outs, given as corners in the artwork. */
function flat(boxes: [number, number, number, number][], z: number) {
  const points: number[] = [];
  for (const [x0, y0, x1, y1] of boxes) {
    const [l, t, r, b] = [px(x0), py(y0), px(x1), py(y1)];
    points.push(l, b, z, r, b, z, r, t, z, l, b, z, r, t, z, l, t, z);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(points, 3));
  return mapToArtwork(geometry);
}

export interface LogoPiece {
  group: Group;
  kind: "lines" | "sun" | "boat" | "ship" | "code" | "tag";
  /** Depth of the front face; the stage shrinks it so the artwork lines up. */
  front: number;
  setOpacity(value: number): void;
  setSheen(value: number): void;
}

export async function buildLogo() {
  const loader = new TextureLoader();
  const [backMap, shipMap, plateMap, faceMap] = await Promise.all(
    [back, ship, plate, face].map(async (source) => {
      const texture = await loader.loadAsync(source);
      texture.colorSpace = NoColorSpace;
      texture.premultiplyAlpha = true;
      texture.anisotropy = 8;
      return texture;
    }),
  );
  const root = new Group();
  const pieces: LogoPiece[] = [];
  const add = (kind: LogoPiece["kind"], front: number, meshes: Mesh[]) => {
    const group = new Group();
    meshes.forEach((mesh, i) => {
      mesh.renderOrder = 10 + pieces.length * 4 + i;
    });
    group.add(...meshes);
    root.add(group);
    const materials = meshes.flatMap((mesh) => mesh.material as ShaderMaterial);
    pieces.push({
      group,
      kind,
      front,
      setOpacity: (value) => {
        group.visible = value > 0.002;
        for (const { uniforms } of materials) uniforms.opacity.value = value;
      },
      setSheen: (value) => {
        for (const { uniforms } of materials)
          if (uniforms.sheen) uniforms.sheen.value = value;
      },
    });
    return group;
  };

  add("lines", -26, [
    new Mesh(
      flat(
        [
          [0, 150, 640, 690],
          [0, 690, 100, 830],
          [100, 690, 1220, 830],
          [1210, 390, 1254, 510],
          [1176, 464, 1210, 500],
        ],
        -26,
      ),
      picture(backMap, false),
    ),
  ]);
  const sun = add("sun", -20, [
    new Mesh(solid(outlines.sun, -20, 9), [picture(backMap, true), side("#c75a06")]),
  ]);
  const heart = new Object3D();
  heart.position.set(px(948), py(297), -20);
  sun.add(heart);
  add("boat", -8, [
    new Mesh(solid(outlines.ship, -8, 9), [picture(shipMap, true), side("#16356e")]),
  ]);
  add("ship", 5, [
    new Mesh(solid(outlines.shipPlate, 0, 12), [picture(plateMap, true), side("#12306a")]),
    new Mesh(solid(outlines.shipFace, 5, 5), [picture(faceMap, true), side("#a9bfdc")]),
  ]);
  add("code", 10, [
    new Mesh(solid(outlines.codePlate, 5, 13), [picture(plateMap, true), side("#12306a")]),
    new Mesh(solid(outlines.codeFace, 10, 5), [picture(faceMap, true), side("#c97400")]),
  ]);
  add("tag", 8, [
    new Mesh(flat([[215, 725, 1095, 972]], 8), picture(shipMap, false)),
  ]);
  return { root, pieces, heart, width: W * UNIT, height: H * UNIT };
}
