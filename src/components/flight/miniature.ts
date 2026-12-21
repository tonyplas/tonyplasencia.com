import { OrthographicCamera, Vector3, Matrix4 } from "three";
import { neighborhood, lots } from "./neighborhood";
import { marquees } from "./marquees";
import { smooth } from "./route";
type GL = WebGLRenderingContext;
const vertex = `
precision highp float;
attribute vec3 position, tint, plate;
uniform mat4 vp;
uniform float seconds, pass;
uniform vec3 chapter;
uniform vec4 flyer;
uniform vec2 bank;
varying vec3 shade,world;
varying float vehicle;
varying vec2 uv;
varying vec3 sunlight;
void main(){
 float t=seconds;
 vec3 p=position;
 float k=plate.z;
 vehicle=k;
 uv=plate.xy;
 shade=tint;
 if(k>=60.) {
   // Rotor hubs stay fixed as the blades counter-rotate in pairs.
   if(k>60.5){
      vec2 hub=vec2(k<63.?-1.:1.,mod(k,2.)<.5?1.:-1.)*vec2(1.19,.91);
      float angle=t*28.*sign(hub.x*hub.y)+k;
      float s=sin(angle), c=cos(angle);
      p.xz=hub+mat2(c,s,-s,c)*(p.xz-hub);
   }
   float s=sin(flyer.w), c=cos(flyer.w);
   p.xz=mat2(c,-s,s,c)*p.xz;
   p.y-=dot(p.xz,bank)*.18;
   p+=flyer.xyz;
 } else if(k>=30.){
   // Street scenes share this renderer and have their own cast of moving props.
   if(k==30.)p.x+=mod(t*3.1+25.,62.)-31.;
   if(k==31.)p.x-=mod(t*4.8+19.,68.)-34.;
   if(k==32.)p+=vec3(7.*sin(t*.68),.6*cos(t*2.07),4.*cos(t*.68));
   if(k==33.)p+=vec3(3.*sin(t*.52),.36*cos(t*1.3),0.);
   if(k==34.)p+=vec3(2.8*sin(t*.32),.07*cos(t*1.55),0.);
   if(k==35.)p.y+=.6+sin(t*2.)*.6;
   if(k==36.)p.y+=.12+sin(t*5.)*.12;
   if(k==37.)p.x+=mod(t*1.45+4.2,9.)-4.5;
   if(k==38.)p+=vec3(5.*sin(t*.47),.67*sin(t*.94),-1.2*cos(t*.47));
   if(k>=40. && k<52.) {
     float f=fract(t*.24+(k-40.)/12.);
     p+=vec3(3.*f*f+.34*sin(k),f*3.,.2*cos(k));
     shade=mix(shade,vec3(1.,.87,.67),f*.43);
   }
   if(k==52.)p.x+=sin(t*.42)*1.4;
   if(k==53.)p.y+=.35*sin(t*3.);
   if(k==54.)p.y+=.19*sin(t*2.+p.x*1.6);
   if(k==55.)p.y+=sin(t*1.1)*.45;
   if (k==56. || k==57. || k==58.) {
     bool street=p.z>20.;
     float scale=street?.35:1.;
     vec3 base=street?vec3(16.6,.2,28.4):vec3(0.);
     vec3 r=(p-base)/scale;
     if (k==58.) {
       float open=street?1.-smoothstep(5.,16.,distance(flyer.xz,base.xz)):smoothstep(.05,1.45,t);
       if(seconds<0. && !street)open=1.;
       r.z=mix(r.z,-4.75+(r.z+4.75)*.075,open);
     } else {
       float lean=sin(t*2.2)*.25 + sin(t*3.4)*.08;
       float level=.5+.5*cos(t*2.2);
       float bend=smoothstep(.95,2.7,r.y);
       r.x+=bend*lean;
       r.z+=bend*.17*sin(t*1.1);
       r.y-=bend*.34*level;
       if(r.y<2.1)r.x+=sign(r.x)*.19*level*sin(3.14159*clamp((r.y-.9)/1.2,0.,1.));
     }
     p=base+scale*r;
   }
 } else if(k>0.5 && k<6.5) {
  float way=k<3.5?1.:-1.;
  float road=k<3.5?k:k-3.;
  float start=floor((p.x+22.+(way>0.?0.:3.))/6.1)*6.1;
  p.x+=mod(start+t*(2.1+road*.54)*way,54.9)-start+(way<0.?1.82:0.);
 } else if(k==7.)p.x+=mod(56.-6.5*t,94.)-54.;
 else if(k==8.)p+=vec3(-25.+sin(t*.21)*4.1,-6.+sin(t*.82)*.73,16.);
 else if(k==9.)p+=vec3(-5.+14.*sin(t*.35),-2.2+.44*sin(t*2.71),28.+1.9*cos(t*.35));
 else if(k==10.)p+=vec3(17.+13.*sin(t*.39+2.),.33*cos(t*3.21),-11.+9.*cos(t*.39+2.));
 else if(k==11.)p.x+=mod(t*3.8+17.,92.)-52.;
 else if(k>=12.&&k<15.){
  float f=fract(t*.48+(k-12.)/3.);
  p.y+=f*2.5;
  p.x+=f*(.66+sin(t*3.+k)*.42);
  p=(p-vec3(13.2,8.2+f*2.5,12.4))*(1.-f*f)+vec3(13.2,8.2+f*2.5,12.4);
 }
 else if(k==15.)p.y+=(1.+cos(t*1.3))*.16*max(0.,18.-p.y);
 else if(k==16.||k==17.){
  float u=floor((p.x+83.)/5.5)*5.5;
  p.x+=mod(u+(k==16.?4.8:-4.5)*t,60.5)-u;
 }
 else if(k>20.)p.y+=max(0.,p.y-.26)*chapter.z*((k-20.==chapter.x?1.:0.)-(k-20.==chapter.y?1.:0.)*.18);
 if(uv.x>=0. && uv.x<.25 && uv.y>.875)uv.x+=mod(floor(t/2.65),3.)*.25;
 if(uv.x>.75 && uv.y>.375 && uv.y<.50){
  float mode=mod(floor(t/4.),3.);
  if(mode>.5)uv+=vec2(mode<1.5?-.50:-.25,.125);
 }
 world=p;
 sunlight=vec3((p.xz+vec2(.53,-.59)*p.y)/114.+.5,.5-p.y/80.);
 gl_Position=pass>.5?vec4(sunlight*2.-1.,1.):vp*vec4(p,1.);
 if(k>=60.) gl_Position.z-=.14;
 if(pass>.5 && k>.5 && (k<20. || k>=30.))gl_Position=vec4(2.,2.,2.,1.);
}`;
const fragment = `
precision highp float;
uniform sampler2D labels,depths;
varying vec3 shade,world,sunlight;
varying float vehicle;
varying vec2 uv;
uniform float pass,seconds;
uniform vec3 target;
uniform vec2 forward;
float shadow(vec2 bias){
 vec2 packedZ=texture2D(depths,sunlight.xy+bias/2048.).rg;
 return step(dot(packedZ,vec2(1.,1./255.))+.0021,sunlight.z);
}
void main(){
 if(pass>.5){
  float depth=gl_FragCoord.z;
  vec2 v=fract(vec2(1.,255.)*depth);
  gl_FragColor=vec4(v.x-v.y/255.,v.y,0.,1.);
  return;
 }
 if(vehicle==7.&&(world.x< -25.2||world.x>35.25))discard;
 if((vehicle==16.||vehicle==17.)&&(world.x< -83.||world.x> -22.))discard;
 vec3 color=shade;
 if(uv.x>=0.)color=texture2D(labels,uv).rgb;
 else {
  float sh=0.;
  if(max(abs(sunlight.x-.5),abs(sunlight.y-.5))<.499) {
   sh=.25*(shadow(vec2(-.53,-.63))+shadow(vec2(.61,-.53))+shadow(vec2(.5,.62))+shadow(vec2(-.64,.56)));
  }
  color*=mix(vec3(1.043,1.006,.97),vec3(.61,.7,.88),sh);
  color*=.86+.14*smoothstep(-.1,1.3,world.y);
  if(world.y< -1.1) {
   float wave=sin(world.x*1.4+world.z*7.7+seconds*1.38)+sin(world.z*4.91-world.x*2.1-seconds);
   color+=.04+vec3(.42,.31,.21)*smoothstep(1.93,2.,wave);
  }
 }
 float away=dot(target.xz-world.xz,forward);
 float fog=smoothstep(12.,78.,away);
 color=mix(color,vec3(1.,.932,.797),fog*.71);
 gl_FragColor=vec4(color,1.);
}`;
function program(gl: GL) {
  const p = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(s) ?? "miniature");
    gl.attachShader(p, s);
    gl.deleteShader(s);
  }
  ["position", "tint", "plate"].forEach((name, i) =>
    gl.bindAttribLocation(p, i, name),
  );
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(p) ?? "miniature");
  return p;
}
export type Shot = {
  mesh: Float32Array;
  signs: string[];
  subject: [number, number, number];
  width: number;
  yaw: number;
  pitch: number;
  offset: number;
  flight?: {
    position: [number, number, number, number];
    bank: [number, number];
    droneVertices: number;
    watchers: [number, number, number, number][];
  };
};
export function miniature(gl: GL, repaint: () => void, shot?: Shot) {
  const model = program(gl),
    u = (name: string) => gl.getUniformLocation(model, name);
  const vp = u("vp"),
    seconds = u("seconds"),
    pass = u("pass"),
    target = u("target"),
    forward = u("forward");
  const batch = gl.createBuffer(),
    data = shot?.mesh ?? neighborhood(),
    count = data.length / 9;
  gl.bindBuffer(gl.ARRAY_BUFFER, batch);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const signs = gl.createTexture(),
    depths = gl.createTexture();
  const refresh = () => {
    gl.activeTexture(gl.TEXTURE6);
    gl.bindTexture(gl.TEXTURE_2D, signs);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      graphics.atlas,
    );
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.activeTexture(gl.TEXTURE0);
  };
  let pendingAtlas = 0;
  const graphics = marquees(() => {
    if (pendingAtlas) return;
    pendingAtlas = requestAnimationFrame(() => {
      pendingAtlas = 0;
      refresh();
      repaint();
    });
  }, shot?.signs);
  refresh();
  gl.activeTexture(gl.TEXTURE7);
  gl.bindTexture(gl.TEXTURE_2D, depths);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    2048,
    2048,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    null,
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  const sun = gl.createFramebuffer(),
    buffer = gl.createRenderbuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, sun);
  gl.bindRenderbuffer(gl.RENDERBUFFER, buffer);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, 2048, 2048);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    depths,
    0,
  );
  gl.framebufferRenderbuffer(
    gl.FRAMEBUFFER,
    gl.DEPTH_ATTACHMENT,
    gl.RENDERBUFFER,
    buffer,
  );
  gl.activeTexture(gl.TEXTURE0);
  function draw() {
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.bindBuffer(gl.ARRAY_BUFFER, batch);
    for (let j = 0; j < 3; j++) {
      gl.enableVertexAttribArray(j);
      gl.vertexAttribPointer(j, 3, gl.FLOAT, false, 36, j * 12);
    }
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, count);
  }
  gl.useProgram(model);
  gl.uniform1i(u("labels"), 6);
  gl.uniform1i(u("depths"), 6);
  gl.uniform1f(pass, 1);
  gl.viewport(0, 0, 2048, 2048);
  gl.clearColor(1, 1, 1, 1);
  draw();
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(sun);
  gl.deleteRenderbuffer(buffer);
  gl.uniform1i(u("depths"), 7);
  gl.uniform1f(pass, 0);
  const chapter = u("chapter"),
    flyer = u("flyer"),
    bank = u("bank");
  const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 380);
  const proj = new Matrix4();
  const pos = new Vector3(),
    look = new Vector3();
  let weights = lots.map(() => 0),
    source = weights,
    index = -1,
    since = 0,
    previous = 0;
  let ratio = 1;
  let points: { x: number; y: number; scale: number; i: number }[] = [];
  return {
    hit(x: number, y: number) {
      const close = points
        .map((p) => ({
          i: p.i,
          d: Math.hypot(p.x - x, (p.y - y / ratio) * 1.23) / p.scale,
        }))
        .filter((v) => v.d < 1);
      return close.sort((a, b) => a.d - b.d)[0]?.i;
    },
    paint(t: number, stop: number, snap: boolean) {
      const width = gl.canvas.width,
        height = gl.canvas.height,
        aspect = width / height;
      if (shot) {
        const yaw = shot.flight
            ? shot.yaw
            : shot.yaw + Math.sin(t * 0.29) * 0.045,
          a = shot.flight
            ? shot.pitch
            : shot.pitch + Math.sin(t * 0.41) * 0.018;
        const w = shot.width,
          h = w / aspect;
        look.fromArray(shot.subject);
        camera.left = -w * (0.5 + shot.offset);
        camera.right = camera.left + w;
        camera.top = h * 0.5;
        camera.bottom = -h * 0.5;
        camera.position
          .set(
            Math.sin(yaw) * Math.cos(a),
            Math.sin(a),
            Math.cos(yaw) * Math.cos(a),
          )
          .multiplyScalar(164)
          .add(look);
        camera.lookAt(look);
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
        proj.multiplyMatrices(
          camera.projectionMatrix,
          camera.matrixWorldInverse,
        );
        gl.useProgram(model);
        if (shot.flight) {
          gl.uniform4fv(flyer, shot.flight.position);
          gl.uniform2fv(bank, shot.flight.bank);
        }
        gl.viewport(0, 0, width, height);
        gl.uniformMatrix4fv(vp, false, proj.elements);
        gl.uniform1f(seconds, t);
        gl.uniform3f(target, look.x, look.y, look.z);
        gl.uniform2f(forward, Math.sin(yaw), Math.cos(yaw));
        gl.clearColor(1, 0.94, 0.84, 1);
        draw();
        // Redraw only the drone geometry. Each aircraft shares the town's
        // depth buffer and casts its own silhouette over the miniature.
        if (shot.flight?.watchers.length) {
          gl.uniform2f(bank, 0.32, -0.14);
          for (const watcher of shot.flight.watchers) {
            gl.uniform4fv(flyer, watcher);
            gl.drawArrays(gl.TRIANGLES, 0, shot.flight.droneVertices);
          }
        }
        return;
      }
      if (stop !== index) {
        source = weights;
        since = index < 0 || snap ? t - 3 : t;
        previous = index;
        index = stop;
      }
      const u = snap ? 1 : smooth((t - since) / 1.48);
      weights = source.map((v, i) => v * (1 - u) + (i === stop ? u : 0));
      const wide = weights[0],
        compact = 1 - smooth((aspect - 0.64) / 0.91);
      look.set(0, 0, 0);
      for (let i = 1; i < lots.length; i++)
        look.addScaledVector(pos.fromArray(lots[i]), weights[i]);
      const yaw = 0.535 + 0.118 * Math.sin(0.21 * t - 0.57) + 0.13 * (1 - wide);
      const angle =
        0.57 + 0.044 * Math.sin(t * 0.24 + 0.31) - 0.13 * (1 - wide);
      const s = Math.sin(yaw),
        c = Math.cos(yaw);
      const h0 = Math.max(56, 51 / aspect),
        h1 = Math.max(28, 20 / aspect);
      const span = h0 * wide + h1 * (1 - wide) + Math.sin(Math.PI * u) * 6;
      const a = span * aspect;
      const dx = -a * (1 - compact) * (0.16 * wide + 0.181 * (1 - wide));
      const dy =
        wide * (-5.7 + compact * 10.9) +
        (1 - wide) * span * (-0.07 + compact * 0.22);
      camera.left = -a * 0.5 + dx;
      camera.right = a * 0.5 + dx;
      camera.top = span * 0.5 - dy;
      camera.bottom = -span * 0.5 - dy;
      camera.position
        .set(s * Math.cos(angle), Math.sin(angle), c * Math.cos(angle))
        .multiplyScalar(165)
        .add(look);
      camera.lookAt(look);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      proj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      // Project the signs and towers separately so tap targets stay on the
      // artwork as the camera banks. Distances are in screen-width units.
      ratio = aspect;
      const minTarget = 20 / (gl.canvas as HTMLCanvasElement).clientWidth;
      const pins = [
        [1, 0, 8.1, 15.31, 4.5],
        [2, 14, 6.2, 15.2, 4.65],
        [3, -13.86, 6.76, 17.1, 3.75],
        [4, 14, 11, 2.17, 5.35],
        [5, 0, 13.43, 2.76, 4.44],
        [5, 0, 16, 0.43, 3],
        [6, 0, 17.3, -10.68, 5.49],
        [6, 0, 19, -14.59, 3],
        [
          7,
          -25 + Math.sin(t * 0.21) * 4.1,
          15.5 + Math.sin(t * 0.82) * 0.73,
          -4.69,
          5.83,
        ],
        [8, 28, 6, 15.35, 4.22],
        ...lots.slice(1).map(([x, y, z], i) => [i + 1, x, y * 0.67, z, 4.75]),
      ];
      points = pins.map(([i, x, y, z, r]) => {
        pos.set(x, y, z).applyMatrix4(proj);
        return {
          i,
          x: (pos.x + 1) / 2,
          y: (1 - pos.y) / (2 * aspect),
          scale: Math.max(minTarget, r / a),
        };
      });
      gl.useProgram(model);
      gl.viewport(0, 0, width, height);
      gl.uniform3f(chapter, index, previous, Math.sin(u * Math.PI) * 0.133);
      gl.uniformMatrix4fv(vp, false, proj.elements);
      gl.uniform1f(seconds, t);
      gl.uniform3f(target, look.x, look.y, look.z);
      gl.uniform2f(forward, s, c);
      gl.clearColor(1, 0.94, 0.84, 1);
      draw();
    },
    dispose() {
      cancelAnimationFrame(pendingAtlas);
      graphics.dispose();
      gl.deleteProgram(model);
      gl.deleteBuffer(batch);
      gl.deleteTexture(depths);
      gl.deleteTexture(signs);
    },
  };
}
