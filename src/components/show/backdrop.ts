/**
 * The four product worlds, painted behind the devices. A slanted edge sweeps
 * the next world over the current one.
 */
import { Mesh, PlaneGeometry, ShaderMaterial, Vector2 } from "three";

export function buildBackdrop() {
  const material = new ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      time: { value: 0 },
      aspect: { value: 1 },
      /** Middle of the devices, in screen heights. */
      center: { value: new Vector2() },
      size: { value: 0.4 },
      upright: { value: 0 },
      /** Worlds on both sides of the edge; -1 shows the sea instead. */
      from: { value: -1 },
      to: { value: 0 },
      sweep: { value: 0 },
      settle: { value: 0 },
    },
    vertexShader:
      "varying vec2 v; void main(){ v=position.xy; gl_Position=vec4(position.xy,1.,1.); }",
    fragmentShader: `varying vec2 v;
      uniform float time,aspect,size,upright,from,to,sweep,settle; uniform vec2 center;
      const vec3 O=vec3(.957,.478,.07);
      float line(float d,float w){ float e=fwidth(d); return smoothstep(w+e,w,abs(d)); }
      float below(float d){ float e=fwidth(d); return smoothstep(e,-e,d); }
      float grain(){ return (fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/170.; }

      // Light studio with one thin orbit.
      vec3 seller(vec2 q){
        vec2 d=q-center; float r=length(d), R=size*(1.30+settle*.05);
        vec3 c=mix(vec3(.985,.982,.976),vec3(.905,.900,.890),smoothstep(-.1,1.05,length(q-vec2(center.x,.35))));
        c=mix(c,vec3(1.,.93,.86),exp(-r*r/(R*R)*1.5)*.85);
        float a=atan(d.y,d.x);
        c=mix(c,vec3(.86,.83,.79),line(r-R,.0011)*.8);
        return mix(c,O,line(r-R,.0026)*smoothstep(.10,0.,abs(mod(a+time*.35,6.283)-3.14)-.22));
      }
      // Dark room, a radar that hardly shows.
      vec3 sentinal(vec2 q){
        vec2 d=q-center; float r=length(d);
        vec3 c=mix(vec3(.075,.079,.092),vec3(.030,.032,.040),smoothstep(0.,1.,r));
        c+=O*exp(-r*r/(size*size)*.85)*.30;
        for(int i=0;i<4;i++){ float R=mod(float(i)*.25+time*.035,1.)*1.15; c+=O*line(r-R,.0009)*(1.-R/1.15)*.34; }
        float turn=mod(atan(d.y,d.x)-time*.45,6.283);
        return c+O*smoothstep(5.1,6.283,turn)*.10*smoothstep(1.1,.2,r);
      }
      // Navy cloth with one stitched seam.
      vec3 seamnest(vec2 q){
        vec2 d=q-center; float r=length(d);
        vec2 k=q*210.;
        float twill=sin((k.x+k.y)*1.7)*.5+.5;
        vec3 c=mix(vec3(.082,.180,.345),vec3(.030,.066,.150),smoothstep(0.,1.05,r))*(.95+twill*.07);
        float p=upright>.5? q.y-center.y+size*1.02+q.x*.20 : q.x-center.x+size*1.34-q.y*.22;
        float along=upright>.5? q.x-q.y*.20 : q.y+q.x*.22;
        float dash=smoothstep(.30,.38,abs(fract(along*15.-settle*2.)-.5));
        return mix(c,vec3(1.,.60,.22),line(p,.0016)*(1.-dash)*.75);
      }

      float drum(vec2 d,float R){
        float r=length(d)/R, a=atan(d.y,d.x)+time*.035;
        float w=.0022/R, m=0.;
        float star=.30*(.52+.48*abs(fract(a*14./6.28318)*2.-1.));
        m=max(m,below(r-star));
        m=max(m,line(r-.335,w*1.3)); m=max(m,line(r-.36,w));
        m=max(m,step(abs(r-.415),.033)*step(abs(fract(a*36./6.28318)-.5),.17+.33*(.448-r)/.066*.8));
        m=max(m,line(r-.47,w*1.3)); m=max(m,line(r-.495,w));
        vec2 b=vec2(fract(a*20./6.28318)-.5,(r-.585)*7.);
        float bird=min(length(b*vec2(1.,1.7))-.20,length((b-vec2(.24,.30))*vec2(1.,2.8))-.17);
        m=max(m,below(bird));
        m=max(m,line(r-.675,w*1.3)); m=max(m,line(r-.70,w));
        vec2 c=vec2(fract(a*52./6.28318)-.5,(r-.745)*13.);
        m=max(m,below(abs(length(c)-.26)-.09));
        m=max(m,line(r-.79,w)); m=max(m,line(r-.815,w*1.3));
        m=max(m,step(abs(r-.875),.042)*step(abs(fract(a*84./6.28318)-.5),(.917-r)/.084*.44));
        m=max(m,line(r-.935,w*1.4)); m=max(m,line(r-.985,w*3.));
        return m*step(r,1.02);
      }
      // Paper white, the bronze drum printed faintly behind.
      vec3 smartlens(vec2 q){
        vec2 d=q-center; float R=size*1.34, r=length(d);
        vec3 c=mix(vec3(.982,.978,.968),vec3(.900,.890,.872),smoothstep(-.1,1.05,length(q-vec2(center.x,.35))));
        vec3 plate=mix(c,vec3(.93,.83,.64),.26);
        c=mix(c,plate,below(r-R));
        return mix(c,vec3(.69,.45,.14),drum(d,R)*.27*below(r-R));
      }

      vec3 world(float id,vec2 q){
        if(id<.5) return seller(q);
        if(id<1.5) return sentinal(q);
        if(id<2.5) return seamnest(q);
        return smartlens(q);
      }
      void main(){
        vec2 q=v*.5*vec2(aspect,1.);
        float reach=aspect*.5+.15;
        float edge=q.x+q.y*.24-mix(reach+.09,-reach-.02,sweep);
        float covered=below(-edge);
        // One orange line runs ahead of the edge.
        float ahead=-edge;
        float stripe=step(0.,ahead)*step(ahead,.007);
        bool moving=sweep>0.&&sweep<1.;
        if(from<-.5){
          if(covered<=0.&&(!moving||stripe<=0.)) discard;
        }
        vec3 c=covered>.5?world(to,q):world(max(from,0.),q);
        if(moving&&covered<=.5&&stripe>0.) c=O;
        gl_FragColor=vec4(c+grain(),1.);
      }`,
  });
  const mesh = new Mesh(new PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return { mesh, uniforms: material.uniforms };
}
