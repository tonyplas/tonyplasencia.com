export const buildings = `
// Two facade systems share a grid. Light is correlated by office suite,
// with blinds, mullions, roofline reflections and dark lower floors.
vec3 facade(vec3 base,vec3 pos,vec3 view){
 vec2 uv=info.xy;
 vec2 cell=floor(uv),v=fract(uv);
 float suite=hash(vec2(floor(uv.x/4.),cell.y));
 float unit=hash(cell);
 float office=step(info.z,1.5);
 float vertical=hash(vec2(cell.x,2.));
 vec2 edge=min(v,1.-v);
 vec2 aa=clamp(fwidth(uv)*.62,vec2(.001),vec2(.17));
 vec2 inset=mix(vec2(.165,.183),vec2(.034,.086),office);
 vec2 pane=smoothstep(inset-aa,inset+aa,edge);
 float frame=pane.x*pane.y;
 float lower=smoothstep(5.,76.,pos.y);
 vec3 sky=twilight(normalize(view.xz),max(0.,.36-.25*lower+view.y*.2));
 vec3 reflectance=(sky*.36+vec3(.023,.042,.077))*mix(.55,1.12,vertical);
 reflectance*=mix(.52,1.,smoothstep(.015,.45,lower));
 reflectance+=vec3(.86,.53,.31)*max(0.,1.-abs(view.y-.05)*6.)*.105;
 float blinds=step(v.y,.78+.13*unit);
 float officeShift=smoothstep(.84,.98,.5+.5*cos(6.28*hash(cell+87.)+clock.x*.093));
 float rooms=smoothstep(.615,.667,.56*suite+.35*unit+.09*vertical+.092*officeShift);
 vec3 bulb=mix(vec3(1.,.647,.334),vec3(1.,.856,.622),unit);
 bulb=mix(bulb,vec3(.62,.78,.9),step(.907,suite));
 float brightness=(.28+.68*unit)*(.63+.37*v.y)*(.48+blinds*.52);
 vec3 glass=reflectance*(.67+.27*unit)+rooms*bulb*brightness;
 glass+=bulb*.24*rooms*smoothstep(.64,.79,v.y);
 glass*=.65+.35*smoothstep(.008,.047,abs(v.x-.5)+aa.x*.41);
 base=base*vec3(.92,.78,.99)*(.79+.35*lower)+vec3(.034,.023,.041);
 base*=.74+.26*smoothstep(.03,.09,v.y);
 base+=vec3(.17,.115,.094)*(1.-smoothstep(.0,.041,abs(v.y-.125)))*.42;
 return mix(base,glass,frame)+rooms*bulb*.066;
}
vec3 roadway(vec3 pos){
 float x=abs(info.x), y=info.y;
 float span=1.-step(440.,pos.z);
 float period=mix(3.,4.,span);
 float grain=hash(floor(pos.xz*18.));
 vec3 asphalt=vec3(.091,.118,.154)*(.85+.31*grain);
 float sheen=pow(max(0.,cos(y*1.0472)),5.)*(.1+.65*x*x);
 asphalt+=vec3(.37,.217,.093)*sheen;
 asphalt+=vec3(.068,.05,.044)*(1.-smoothstep(.02,.26,abs(fract(x*period)-.5)));
 float paint=1.-smoothstep(.008,.015+fwidth(x),abs(x-.93));
 if(fract(y*.55)<.43&&x>.14&&x<.86)
    paint=max(paint,1.-smoothstep(.014,.03+fwidth(x),abs(fract(x*period+.5)-.5)));
 if(x<.056 && x>.032) asphalt+=vec3(.72,.418,.117);
 if(span<.5 && abs(mod(pos.z+10.,120.)-60.)<3.1 && fract(x*15.)<.57)paint=.92;
 return asphalt+vec3(.61,.61,.56)*paint*.72;
}
`;
