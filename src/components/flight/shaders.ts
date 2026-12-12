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
uniform sampler2D skyline;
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
uniform mat4 transform;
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
      float travel=mod(clock.x*detail.x+detail.y,555.);
      p+=vec3(.81,-.0105,.586)*travel;
    }
    if (detail.z==8.) {
      p.xz=vec2(detail.x,detail.y)+rot(clock.x*.38)*(p.xz-vec2(detail.x,detail.y));
    }
    if(detail.z==10.)p.x+=mod(clock.x*38.+245.,880.)-440.;
    if(detail.z==12.) p.x+=mod(clock.x*detail.x+detail.y,795.)-398.;
    world=p;
    if(plane>=0.)p.y=plane*2.-p.y;
    if(detail.z>8.9 && detail.z<10.) {
      if(clock.w<.5 || plane>=0.){gl_Position=vec4(3.,3.,3.,1.);distanceZ=0.;return;}
      p.xz+=vec2(cos(lens.z),-sin(lens.z))*detail.x;
      info=vec3(detail.z-9.+.125+detail.x/88.,detail.y,5.);
    }
    gl_Position=transform*vec4(p.x,p.y,-p.z,1.);
    distanceZ=gl_Position.w;
    gl_PointSize=clamp(abs(detail.x)*scale*134./max(5.,distanceZ),2.,scale*100.);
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
uniform sampler2D ground;
uniform sampler2D streets;
uniform sampler2D downtown;
vec3 aerial(vec2 uv){
  vec2 detail=vec2((world.x+1300.)/3300.,(1550.-world.z)/2450.);
  float edge=max(abs(detail.x-.5),abs(detail.y-.5));
  if(edge>=.5)return texture2D(ground,uv).rgb;
  return mix(texture2D(downtown,detail).rgb,texture2D(ground,uv).rgb,smoothstep(.46,.5,edge));
}
uniform float lights;
${noise}
${dusk}
${tide}
${buildings}
void main(){
  if(lights>0.){
    float r=length(gl_PointCoord-.5)*2.;
    float alpha=(max(0.,1.-r)*max(0.,1.-r)*.76+exp(-r*14.))*exp(-distanceZ*.00056);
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
  float fog=1.-exp(-.000149*distanceZ);
  float marine=1.-smoothstep(24.,175.,world.y);
  float seaLayer=value(world.xz*.00098+vec2(.013,-.006)*clock.x);
  fog+=marine*smoothstep(190.,3600.,distanceZ)*(.04+.25*smoothstep(.25,.90,seaLayer))*(1.-fog);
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
  }else if(info.z>13.5){
    vec2 uv=vec2((world.x+9500.)/14336.,(4608.-world.z)/9216.);
    vec3 photo=aerial(uv);
    color=ink*.34+photo*vec3(.33,.315,.396);
    color*=.83+.2*value(world.xz*.43)+.07*hash(floor(world.xz*9.));
  }else if(info.z>12.5){
    vec2 uv=vec2((world.x+9500.)/14336.,(4608.-world.z)/9216.);
    vec3 layer=texture2D(streets,uv).rgb;
    if(layer.r>.49){
      color=surface(world.xz,normalize(dir.xz),abs(dir.y),clock.x);
    }else{
      vec3 ortho=aerial(uv);
      vec3 albedo=max(ortho-vec3(.193,.208,.216),vec3(.0));
      color=pow(albedo,vec3(1.04)) * vec3(.61,.638,.765) + vec3(.018,.035,.055);
      color*=1.-layer.b*.21;
      float glowing=pow(max(.0,cos(world.x*.12)*cos(world.z*.129)),4.);
      vec3 street=vec3(.092,.108,.145)+vec3(.86,.448,.146)*(.11+glowing*.66);
      float traffic=pow(max(.0,sin(world.x*.142+world.z*.092+clock.x*.8)),5.);
      color=mix(color,street,.29*smoothstep(.14,.85,layer.g));
      color*=.89+.125*value(world.xz*.62)+.08*hash(floor(world.xz*8.));
      color+=vec3(1.,.48,.185)*traffic*.087*layer.g;
      color+=vec3(1.,.636,.32)*step(.916,hash(floor(world.xz*.38)))*layer.b*.49;
    }
  }else{
    float lum=dot(ink,vec3(.28,.56,.16));
    vec3 grade=vec3(.037,.052,.086)+mix(ink,vec3(lum),.42)*vec3(.844,.776,.822);
    color=mix(grade,ink,smoothstep(.31,.7,lum));
    color*=.77+.23*smoothstep(.2,14.,world.y);
  }
  vec3 air=mix(vec3(.215,.269,.354),horizon(normalize(dir.xz)),.10+.19*smoothstep(.03,.46,dir.y));
  color=mix(color,air,clamp(fog*.94,0.,1.));
  gl_FragColor=vec4(color,1.);
}`;
