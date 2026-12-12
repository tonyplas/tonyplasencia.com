import { dusk, tide, heavens } from "./atmosphere";
import { buildings } from "./surfaces";
// The horizon and the city share the same lens. +Z is forward, +Y is up.
export const backdropVertex = `
attribute vec2 a;
varying vec2 screen;
void main() {
  screen = a;
  gl_Position = vec4(a, 1., 1.);
}`;
const noise = `
float hash(vec2 v) {
  vec3 p = fract(v.xyx * vec3(.1031,.1030,.0973));
  p += dot(p, p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float value(vec2 x) {
  vec2 i = floor(x), f = fract(x);
  f = f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
    mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
}
`;
export const backdropFragment = `
precision highp float;
uniform vec4 lens; // aspect, focal length, yaw, pitch
uniform vec3 eye;
uniform vec4 clock; // time, roll, haze, free flight
varying vec2 screen;
${noise}
${dusk}
${tide}
${heavens}`;
export const vertex = `
attribute vec3 pos;
attribute vec3 pigment;
attribute vec3 detail;
uniform vec3 eye;
uniform vec4 lens;
uniform vec4 clock;
uniform vec4 model;
uniform vec4 shift;
uniform float scale;
varying vec3 world;
uniform float plane;
varying vec3 ink;
varying vec3 info;
varying float distanceZ;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
  vec3 p = pos;
  world=pos;
  ink=pigment;
  info=detail;
  if (model.x>0.){
    if(detail.z==6.) {
      vec2 center = sign(p.xz)*vec2(1.18,.87);
      p.xz=center+rot(clock.x*38.*sign(p.x*p.z))*(p.xz-center);
    }
    p.yz=rot(model.z)*p.yz;
    p.xz=rot(model.w)*p.xz;
    p.xy=rot(model.y)*p.xy;
    distanceZ=0.;
    float factor=8./(8.+p.z);
    gl_Position=vec4((p.xy*model.x*factor+shift.xy)*vec2(1./lens.x,1.),p.z*.24,1.);
    gl_PointSize=detail.x*scale;
  } else {
    if (detail.z==7.) {
      float velocity=sign(p.x)*abs(detail.x);
      p.z+=mod(clock.x*velocity+detail.y,510.);
    }
    if (detail.z==8.) {
      p.xz=vec2(detail.x,detail.y)+rot(clock.x*.38)*(p.xz-vec2(detail.x,detail.y));
    }
    if(detail.z==10.)p.x+=mod(clock.x*38.+245.,880.)-440.;
    if(detail.z==12.) p.x+=mod(clock.x*detail.x+detail.y,795.)-398.;
    world=p;
    if(plane>=0.)p.y=plane*2.-p.y;
    p -= eye;
    p.xz = rot(lens.z)*p.xz;
    if(detail.z>8.9 && detail.z<10.) {
      if(clock.w<.5 || plane>=0.)p.z=-500.;
      p.x+=detail.x;
      info=vec3(detail.z-9.+.125+detail.x/88.,detail.y,5.);
    }
    p.yz = rot(-lens.w)*p.yz;
    p.xy = rot(clock.y)*p.xy;
    distanceZ = p.z;
    gl_Position = vec4(p.x/lens.x*2.*lens.y, p.y*2.*lens.y, p.z*1.00152-1.,p.z);
    gl_PointSize=clamp(abs(detail.x)*scale*100./max(5.,p.z),2.,scale*100.);
  }
}`;
export const fragment = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
varying vec3 world;
uniform float plane;
varying vec3 ink;
varying vec3 info;
varying float distanceZ;
uniform vec4 clock;
uniform vec3 eye;
uniform sampler2D signs;
uniform float lights;
${noise}
${dusk}
${tide}
${buildings}
void main(){
  if(lights>0.){
    float r=length(gl_PointCoord-.5)*2.;
    float alpha=(max(0.,1.-r)*max(0.,1.-r)*.76+exp(-r*14.))*exp(-distanceZ*.003);
    gl_FragColor=vec4(ink*alpha,1.);
    return;
  }
  vec3 color=ink;
  if(distanceZ==0.){
    float lum=dot(ink,vec3(.28,.6,.12));
    gl_FragColor=vec4(mix(vec3(lum)*vec3(.97,1.04,1.13),ink,step(.49,lum)*.67+.14),1.);
    return;
  }
  if(plane>=0.&&world.y<plane+.01)discard;
  vec3 dir=normalize(world-eye);
  float fog=1.-exp(-.00186*distanceZ);
  if(info.z>10.5&&info.z<11.5){
    if(plane>=0.)discard;
    color=surface(world.xz,normalize(dir.xz),abs(dir.y),clock.x);
  } else if(info.z>4.5 && info.z<5.5){
    vec4 symbol=texture2D(signs,info.xy);
    if(symbol.a<.28)discard;
    color=symbol.rgb;
  }else if(info.z>.5 && info.z<2.5){
    color=facade(ink,world,dir);
  }else if(info.z>2.5 && info.z<3.5){
    if(gl_FrontFacing==(plane>=0.))discard;
    vec4 label=texture2D(signs,info.xy);
    if(label.a<.04) discard;
    color=label.rgb*(.92+.08*smoothstep(0.,.75,fract(info.y*16.)));
  }else if(info.z>3.5 && info.z<4.5){
    color=roadway(world);
  }else if(info.z>12.5){
    vec2 city=world.xz;
    vec2 block=abs(fract(city/vec2(43.,40.))-.5);
    float rim=max(block.x,block.y);
    float lamp=pow(max(0.,cos(city.x*.195)*cos(city.y*.157)),9.);
    color=vec3(.114,.136,.153)+vec3(.04,.012,.006)*value(city*.43);
    color*=.71+.37*smoothstep(.22,.43,rim);
    color+=vec3(.191,.1,.041)*lamp;
    if(rim>.428)color*=.58;
    color+=vec3(.16,.155,.136)*(1.-smoothstep(0.,.012,abs(.43-rim)));
  }else{
    float lum=dot(ink,vec3(.28,.56,.16));
    vec3 grade=vec3(.037,.052,.086)+mix(ink,vec3(lum),.42)*vec3(.844,.776,.822);
    color=mix(grade,ink,smoothstep(.31,.7,lum));
    color*=.77+.23*smoothstep(.2,14.,world.y);
  }
  vec3 air=mix(vec3(.228,.298,.414),horizon(normalize(dir.xz)),.21+.22*smoothstep(.03,.46,dir.y));
  color=mix(color,air,clamp(fog*.94,0.,1.));
  gl_FragColor=vec4(color,1.);
}`;
