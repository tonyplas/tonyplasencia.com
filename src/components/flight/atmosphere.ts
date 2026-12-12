// Shared lighting for the sky, the glass on the towers and both bodies of water.
export const dusk = `
vec3 horizon(vec2 dir) {
  float warm=pow(max(0.,dot(dir,vec2(.294,.956))),5.);
  return mix(vec3(.43,.515,.612), vec3(1.,.631,.415),warm);
}
vec3 twilight(vec2 dir,float h) {
  vec3 band = horizon(dir);
  vec3 high = mix(vec3(.205,.315,.464),vec3(.031,.083,.176),smoothstep(.08,.68,h));
  return mix(high,band,exp(-max(0.,h-.035)*9.5));
}
`;
export const tide = `
uniform sampler2D reflection;
uniform vec2 resolution;
vec3 surface(vec2 world,vec2 dir,float slope,float t){
  vec2 rip=world*vec2(.19,1.24);
  float swell=value(rip*.23+vec2(.05,-.15)*t);
  float wave=value(rip+vec2(.42,.52)*t+swell*2.);
  float thin=value(rip*vec2(2.72,3.64)-vec2(.34,.8)*t+wave*2.);
  float spec=wave*.7+thin*.3;
  vec2 warp=vec2(thin-.5,spec-.5)*vec2(.009,.052)*(.52+swell);
  vec2 uv=gl_FragCoord.xy/resolution;
  vec4 nearBank=texture2D(reflection,uv+warp);
  vec4 farBank=texture2D(reflection,uv+warp*.69+vec2(.001,.006));
  vec4 mirrored=mix(nearBank,farBank,.33);
  float glint=pow(max(0.,dot(dir,vec2(.294,.956))),47.);
  vec3 sea=mix(vec3(.023,.076,.123),twilight(dir,slope*.7),.46);
  sea+=vec3(.9,.462,.24)*glint*(.14+.72*smoothstep(.46,.94,spec));
  vec3 glass=mirrored.rgb*vec3(.83,.895,.96);
  vec3 result=sea*(1.-mirrored.a)+glass;
  result*=.79+.25*spec+.13*swell;
  result+=vec3(.12,.15,.18)*(.52+.54*glint)*smoothstep(.66,.89,thin)*swell;
  return result;
}
`;
export const heavens = `
void main(){
  vec2 r=screen*vec2(lens.x,1.)*.5;
  vec2 p=mat2(cos(clock.y),-sin(clock.y),sin(clock.y),cos(clock.y))*r/lens.y;
  float co=cos(lens.w),si=sin(lens.w);
  vec3 ray=vec3(p.x,co*p.y-si,co+si*p.y);
  float az=atan(ray.x,ray.z)+lens.z;
  az=atan(sin(az),cos(az));
  vec2 dir=vec2(sin(az),cos(az));
  float h=ray.y/length(ray.xz);
  vec3 col=twilight(dir,abs(h));
  if(h>0.){
    float d=length(vec2(az-.30,h-.15));
    col+=vec3(.55,.295,.128)*exp(-d*7.);
    float star=hash(floor(vec2(az,h)*246.));
    col+=vec3(.52,.6,.73)*step(.997,star)*smoothstep(.14,.75,h);
    vec2 sky=vec2(az,h);
    vec2 cp=vec2(az*4.3+clock.x*.003,h*51.+sin(az*4.)*.34);
    float cirrus=value(cp)*.56+value(cp*2.41)*.29+value(cp*6.1)*.15;
    float mist=smoothstep(.41,.86,cirrus)*smoothstep(.036,.16,h);
    col=mix(col,mix(vec3(1.,.68,.5),vec3(.09,.149,.266),smoothstep(.088,.33,h+cirrus*.069)),mist*.74);
    float moon=length(vec2(az+.369,h-.285));
    col+=vec3(.48,.58,.68)*(.16*exp(-moon*24.)+.95*(1.-smoothstep(.018,.020,moon)))*(1.-.72*mist);
    for(int i=0;i<3;i++){
      float k=float(i);
      float v=az+eye.x*.00018+k*9.;
      float ridge=.102-.024*k+.048*(value(vec2(v*5.,k))-.5)+.025*(value(vec2(v*17.,1.))-.5)+.012*value(vec2(v*72.,k));
      if(h<ridge){
        col=mix(vec3(.086,.145,.236),horizon(dir),.38-.123*k);
        float l=hash(floor(sky*vec2(820.,910.)));
        if(l>.964 && ridge>h+.009)col+=vec3(.97,.69,.34)*(.51+.22*value(sky*131.));
      }
    }
    float skyline=hash(vec2(floor(az*148.),7.))*.031+.004;
    if(h<skyline){
      col=vec3(.125,.174,.252)+vec3(.9,.55,.29)*.61*step(.894,hash(floor(sky*vec2(790.,825.))));
    }
  }else{
    float depth=eye.y/max(-h,.0001);
    col=surface(eye.xz+dir*depth,dir,-h,clock.x);
    col=mix(col,vec3(.18,.232,.325),smoothstep(660.,1550.,depth)*.59);
  }
  gl_FragColor=vec4(col+(hash(gl_FragCoord.xy)-.5)*.011,1.);
}`;
