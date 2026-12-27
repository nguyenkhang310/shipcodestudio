/** First light over the sea, and the thin streaks that pass the logo. */
import {
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
  Vector3,
} from "three";

/** Full-screen sky. `sun` is the sun's place on screen, from -1 to 1. */
export function buildSky() {
  const material = new ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      sun: { value: new Vector2() },
      aspect: { value: 1 },
      time: { value: 0 },
      horizon: { value: 0 },
      disc: { value: 0 },
    },
    vertexShader:
      "varying vec2 v; void main(){ v=position.xy; gl_Position=vec4(position.xy,1.,1.); }",
    fragmentShader: `varying vec2 v; uniform vec2 sun; uniform float aspect,time,horizon,disc;
      void main(){
        float y=clamp((v.y-horizon)/(1.-horizon),0.,1.);
        vec3 c=mix(vec3(.180,.285,.455),vec3(.060,.135,.300),smoothstep(0.,.42,y));
        c=mix(c,vec3(.022,.050,.128),smoothstep(.28,1.,y));
        vec2 d=(v-sun)*vec2(aspect,1.);
        float r=length(d);
        c=mix(c,vec3(.98,.53,.20),exp(-r*2.7)*.46);
        c=mix(c,vec3(.98,.60,.30),exp(-y*8.)*exp(-abs(d.x)*1.35)*.46);
        // The sun itself stays small and soft.
        c=mix(c,vec3(1.,.87,.68),smoothstep(disc*1.45,disc*.75,r)*step(.002,disc));
        // Fine grain keeps the long gradient free of bands.
        c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;
        gl_FragColor=vec4(c,1.);
      }`,
  });
  const mesh = new Mesh(new PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return { mesh, uniforms: material.uniforms };
}

const WAVES = `
  float swell(vec2 p){
    return sin(p.x*.17+time*1.1)*.34+sin(p.x*.09-p.y*.21+time*.8)*.4
      +sin(p.x*.41+p.y*.33+time*1.7)*.14;
  }
  float ripple(vec2 p){
    return swell(p)+sin(p.x*.9-p.y*.7+time*2.3)*.07+sin(p.x*1.3+p.y*1.7-time*2.)*.05
      +sin(p.x*2.7-p.y*2.1+time*3.1)*.022;
  }`;

export function buildSea() {
  const geometry = new PlaneGeometry(420, 420, 150, 150);
  geometry.rotateX(-Math.PI / 2);
  const material = new ShaderMaterial({
    toneMapped: false,
    uniforms: {
      time: { value: 0 },
      sunDir: { value: new Vector3(0, 0.1, -1) },
      wake: { value: 0 },
      drift: { value: 0 },
    },
    vertexShader: `varying vec3 w; uniform float time,drift; ${WAVES}
      void main(){ vec4 p=modelMatrix*vec4(position,1.); p.y+=swell(p.xz+vec2(drift,0.)); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }`,
    fragmentShader: `varying vec3 w; uniform float time,wake,drift; uniform vec3 sunDir; ${WAVES}
      float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        #define H(o) fract(sin(dot(i+o,vec2(127.1,311.7)))*43758.5453)
        return mix(mix(H(vec2(0.)),H(vec2(1.,0.)),f.x),mix(H(vec2(0.,1.)),H(vec2(1.)),f.x),f.y); }
      void main(){
        vec2 p=w.xz+vec2(drift,0.);
        float e=.16, h=ripple(p);
        float far=length(w-cameraPosition), calm=smoothstep(150.,20.,far);
        vec3 n=normalize(vec3((h-ripple(p+vec2(e,0.)))/e*calm,1.,(h-ripple(p+vec2(0.,e)))/e*calm));
        vec3 V=normalize(cameraPosition-w), R=reflect(-V,n);
        float f=pow(1.-max(dot(n,V),0.),4.);
        vec3 deep=mix(vec3(.012,.038,.100),vec3(.035,.115,.255),smoothstep(-.7,.9,h)*.75);
        float toSun=max(dot(normalize(vec2(-V.x,-V.z)),normalize(sunDir.xz)),0.);
        vec3 low=mix(vec3(.180,.285,.455),vec3(.70,.46,.29),pow(toSun,18.)*.62);
        vec3 sky=mix(low,vec3(.055,.125,.280),smoothstep(0.,.45,R.y));
        vec3 c=mix(deep,sky,clamp(f*.62,0.,.75)*smoothstep(4.,46.,far));
        float s=max(dot(R,sunDir),0.);
        c+=vec3(1.,.66,.34)*(pow(s,70.)*.20+pow(s,300.)*.95)*smoothstep(18.,75.,far);
        // Foam along the hull and in the wake behind it.
        float back=9.-w.x, side=abs(w.z);
        float arms=smoothstep(1.5,0.,abs(side-(3.+back*.34)))*step(0.,back)*exp(-back*.028);
        float bow=smoothstep(1.25,0.,abs(side-3.2*smoothstep(-1.,9.,back)))*smoothstep(-6.5,-3.,back)*step(back,25.);
        float trail=smoothstep(3.6,1.,side)*smoothstep(22.,28.,back)*exp(-(back-22.)*.03);
        float foam=(arms*.75+bow*.95+trail*.7)*wake;
        float bubbles=noise(p*1.5+vec2(time*1.4,0.))*.6+noise(p*4.2+vec2(time*2.,0.))*.5;
        c=mix(c,vec3(.86,.91,.97),smoothstep(.42,.72,foam*bubbles*1.7)*.88);
        c=mix(c,low,smoothstep(70.,205.,far)*.92);
        gl_FragColor=vec4(c,1.);
      }`,
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  const group = new Group();
  group.add(mesh);
  return { group, uniforms: material.uniforms };
}

/** A few fine streaks behind the logo, like the ones drawn in it. */
export function buildStreaks(count = 18) {
  const mesh = new InstancedMesh(
    new PlaneGeometry(1, 1),
    new MeshBasicMaterial({
      color: "#ffc98a",
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      toneMapped: false,
    }),
    count,
  );
  mesh.frustumCulled = false;
  // A fixed spread, so the picture is the same on every visit.
  const random = (seed: number) => {
    const value = Math.sin(seed * 91.7) * 43758.5453;
    return value - Math.floor(value);
  };
  const items = Array.from({ length: count }, (_, i) => ({
    x: random(i + 1) * 150,
    y: random(i + 40) * 40 - 7,
    z: random(i + 80) * 34 - 42,
    length: 5 + random(i + 120) * 20,
    height: 0.04 + random(i + 160) * 0.07,
    speed: 0.6 + random(i + 200) * 1.4,
  }));
  const matrix = new Matrix4();
  let travelled = 0;
  return {
    mesh,
    update(delta: number, speed: number) {
      travelled += delta * speed;
      items.forEach((item, i) => {
        const x = ((item.x + travelled * item.speed) % 150) - 75;
        const stretch = 0.5 + Math.min(3.2, speed / 34);
        matrix.makeScale(item.length * stretch, item.height, 1);
        matrix.setPosition(-x, item.y, item.z);
        mesh.setMatrixAt(i, matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
