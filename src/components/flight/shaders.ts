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
uniform vec4 clock; // time, roll, haze, moon direction
varying vec2 screen;
${noise}
void main(){
  vec2 r = screen * vec2(lens.x,1.) * .5;
  r = mat2(cos(clock.y),-sin(clock.y),sin(clock.y),cos(clock.y))*r;
  vec2 p = r / lens.y;
  float co = cos(lens.w), si = sin(lens.w);
  vec3 ray = vec3(p.x,co*p.y-si,co+si*p.y);
  float az = atan(ray.x,ray.z)+lens.z;
  az=atan(sin(az),cos(az));
  float h = ray.y/length(ray.xz);
  float mx = clock.w;
  vec2 disc = (p-vec2(mx-lens.z,.351+tan(lens.w)-.175));
  float d = length(disc);
  vec3 horizon = mix(vec3(.185,.575,.50),vec3(.265,.46,.57),clock.z);
  vec3 glow = vec3(.39,.94,.64);
  vec3 col = vec3(.004,.028,.046) + horizon * exp(-max(0.,h)*6.4);
  col += glow*(.075/(.14+d)*.5 + .22*exp(-d*7.));
  if(h>0.){
    vec2 sky = vec2(az,h);
    vec2 stars = sky*148.;
    float seed = hash(floor(stars));
    if(seed>.973){
      float star = max(0.,1.-length(fract(stars)-.5)*5.);
      col += vec3(.76,1.,.9)*star*fract(seed*320.)*(.74+.26*sin(clock.x+seed*910.));
    }
    float radius = .111;
    col += glow*.23*exp(-abs(d-radius)*16.);
    if(d<radius){
      vec2 uv = disc/radius;
      float maria = value(uv*6.)*.09+value(uv*14.)*.055;
      col = vec3(.81,1.,.845)-maria+uv.y*.1;
      col *= .92+.08*smoothstep(.0,.27,fract(uv.y*21.));
    }
    vec2 cp = sky*vec2(3.85,65.)+vec2(clock.x*.009,0.);
    float cloud = value(cp)*.65+value(cp*2.6)*.25+value(cp*7.)*.1;
    col = mix(col, vec3(.055,.195,.201)+.25*glow*exp(-d*3.),smoothstep(.55,.84,cloud)*.7);
    for (int i=0;i<3;i++){
      float k=float(i);
      float v=az+eye.x*.0003+k*12.;
      float mountain = .096-.025*k+.065*(value(vec2(v*6.,k))-.5)+.041*(value(vec2(v*25.,1.))-.5)+.009*value(vec2(v*121.,k));
      if (h < mountain){
        col = horizon*(.65-.145*k)+vec3(.006,.018,.024);
        if (hash(floor(sky*vec2(403.,590.)))>.979 && mountain>h+.018)
          col+=vec3(.8,.85,.51)*(.63-.12*k);
      }
    }
    float tower = hash(vec2(floor(az*95.),4.))*.057+.008;
    if(h<tower) {
      col = mix(vec3(.021,.093,.096),horizon*.42,tower*10.);
      if(hash(floor(sky*vec2(670.,440.)))>.91) col+=vec3(.27,.50,.31);
    }
  }else{
    float depth=eye.y/max(-h,.0001);
    vec2 world=eye.xz+vec2(sin(az),cos(az))*depth;
    vec2 wave=world*vec2(.125,1.8)+vec2(clock.x*.85,clock.x*.43);
    float chop = value(wave)*.75 + value(wave*2.65)*.25;
    float trail = exp(-abs(az-mx)*10.)+exp(-abs(az)*6.)*.42;
    col = vec3(.002,.052,.064)+vec3(.022,.13,.125)*chop;
    col += horizon*exp(h*8.)*.65;
    col += vec3(.34,.91,.68)*((.17+trail)*smoothstep(.53,.875,chop)+trail*.065);
    col += vec3(.63,.45,.19)*smoothstep(.72,.95,chop)*max(0.,cos((world.x+5.)*.125));
  }
  if(h<0.){
    float farBank = (1.-smoothstep(1700.,1830.,eye.z))*smoothstep(.3,.8,cos(az));
    col=mix(col,vec3(.102,.296,.274),farBank*smoothstep(340.,550.,eye.y/max(-h,.001)));
  }
  gl_FragColor=vec4(col+(hash(gl_FragCoord.xy)-.5)*.024,1.);
}`;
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
varying vec3 ink;
varying vec3 info;
varying float distanceZ;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
  vec3 p = pos;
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
      p.z+=mod(clock.x*detail.x+detail.y,310.);
    }
    if (detail.z==8.) {
      p.xz=vec2(detail.x,detail.y)+rot(clock.x*.38)*(p.xz-vec2(detail.x,detail.y));
    }
    if(detail.z==10.)p.x+=mod(clock.x*38.+245.,880.)-440.;
    p -= eye;
    p.xz = rot(lens.z)*p.xz;
    if(detail.z>8.9 && detail.z<10.) {
      p.x+=detail.x;
      info=vec3(detail.z-9.+.125+detail.x/120.,detail.y,5.);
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
varying vec3 ink;
varying vec3 info;
varying float distanceZ;
uniform vec4 clock;
uniform sampler2D signs;
uniform float lights;
${noise}
void main(){
  if(lights>0.){
    float r=length(gl_PointCoord-.5)*2.;
    float alpha=(max(0.,1.-r)*max(0.,1.-r)*.76+exp(-r*14.))*exp(-distanceZ*.003);
    gl_FragColor=vec4(ink*alpha,1.);
    return;
  }
  vec3 color=ink;
  if(info.z==11.){
    vec2 uv=info.xy*vec2(.2,1.3);
    float chop=value(uv+clock.x*vec2(-.12,.78));
    float strip=pow(.5+.5*sin(uv.x*2.+chop*1.3),8.);
    color+=vec3(.06,.22,.23)*chop+vec3(.9,.59,.27)*strip*smoothstep(.44,.92,chop);
  }else if(info.z>4.5 && info.z<5.5){
    vec4 symbol=texture2D(signs,info.xy);
    if(symbol.a<.22)discard;
    color=symbol.rgb;
  }else if(info.z>.5 && info.z<2.5){
    vec2 uv=info.xy, cell=floor(uv), f=fract(uv);
    float w=hash(cell);
    float strip=hash(vec2(floor(cell.y),floor(cell.x*.188)));
    vec2 edge=min(f,1.-f);
    vec2 soften=max(fwidth(uv)*.65,vec2(.002));
    vec2 rim=mix(vec2(.105,.18),vec2(.21,.24),step(1.5,info.z));
    vec2 mask=smoothstep(rim-soften,rim+soften,edge);
    vec3 lamp=mix(vec3(.27,.83,.64),vec3(1.,.76,.46),step(.63,strip));
    color+=mask.x*mask.y*(vec3(.009,.042,.04)+lamp*(.18+.72*w)*step(.775,w*.73+strip*.27));
    color+=vec3(.02,.048,.044)*(1.-smoothstep(.0,.062,edge.y));
  } else if(info.z>2.5 && info.z<3.5){
    vec4 label=texture2D(signs,info.xy);
    if(!gl_FrontFacing) discard;
    if(label.a<.02) discard;
    color=label.rgb*ink;
  } else if(info.z>3.5 && info.z<4.5){
    float x=abs(info.x);
    color+=vec3(.055,.086,.078)*smoothstep(.86,1.,x);
    if(abs(x-.05)<.012)color+=vec3(.82,.55,.23);
    if(abs(x-.48)<.012 && fract(info.y)>.48)color+=vec3(.52,.67,.6);
    color+=vec3(.07,.135,.119)*pow(max(0.,cos(info.y*1.08)),6.)*x;
  }
  float mist=smoothstep(8.,637.,distanceZ);
  vec3 fog=mix(vec3(.116,.34,.313),vec3(.151,.27,.332),clock.z);
  color=mix(color,fog,mist*.88);
  gl_FragColor=vec4(color,1.);
}`;
