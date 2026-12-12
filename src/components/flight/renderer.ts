import { localSigns, lightSigns } from "./signage";
import { addGlyphs } from "./landmarks";
import { altitude, avenue, smooth, type Pose } from "./route";
import { city } from "./city";
import { airframe } from "./drone";
import { atlas, type Mesh } from "./geometry";
import { backdropVertex, backdropFragment, vertex, fragment } from "./shaders";

type GL = WebGLRenderingContext;
function program(gl: GL, vs: string, fs: string) {
  const p = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(s) ?? "shader");
    gl.attachShader(p, s);
    gl.deleteShader(s);
  }
  gl.bindAttribLocation(p, 0, vs === vertex ? "pos" : "a");
  if (vs === vertex) {
    gl.bindAttribLocation(p, 1, "pigment");
    gl.bindAttribLocation(p, 2, "detail");
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(p) ?? "program");
  const location = (name: string) => gl.getUniformLocation(p, name);
  return {
    p,
    eye: location("eye"),
    lens: location("lens"),
    clock: location("clock"),
    model: location("model"),
    shift: location("shift"),
    plane: location("plane"),
    resolution: location("resolution"),
    reflection: location("reflection"),
    scale: location("scale"),
    lights: location("lights"),
  };
}

export function renderer(canvas: HTMLCanvasElement, repaint: () => void) {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!gl || !gl.getExtension("OES_standard_derivatives")) return null;
  const sky = program(gl, backdropVertex, backdropFragment);
  const world = program(gl, vertex, fragment);
  const buffers: WebGLBuffer[] = [];
  const upload = (data: number[]) => {
    const b = gl.createBuffer()!;
    buffers.push(b);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    return { b, count: data.length / 9 };
  };
  const sheet = upload([-1, -1, 3, -1, -1, 3]);
  const batch = (m: Mesh) => ({
    tris: upload(m.tris),
    lights: upload(m.lights),
  });
  const blocks = city().map(({ mesh, z }) => ({
    ...batch(mesh),
    z,
    roofs: mesh.roofs,
  }));
  const craft = batch(airframe());
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  const texture = atlas();
  addGlyphs(texture.getContext("2d")!);
  localSigns(texture.getContext("2d")!);
  function uploadSigns() {
    if (!gl) return;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      texture,
    );
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  const stopLoading = lightSigns(texture, () => {
    uploadSigns();
    repaint();
  });
  uploadSigns();
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR,
  );
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.enableVertexAttribArray(0);
  const draw = (data: ReturnType<typeof upload>, points: boolean) => {
    if (!data.count) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, data.b);
    for (let j = 0; j < 3; j++)
      gl.vertexAttribPointer(j, 3, gl.FLOAT, false, 36, j * 12);
    gl.drawArrays(points ? gl.POINTS : gl.TRIANGLES, 0, data.count);
  };
  // The secondary camera mirrors the visible waterfront at a lower resolution.
  // Its alpha channel leaves the sky visible between reflections.
  const water = gl.createFramebuffer();
  const reflection = gl.createTexture();
  const depth = gl.createRenderbuffer();
  let rw = 1,
    rh = 1;
  let width = 1,
    height = 1;
  return {
    clearance(x: number, z: number) {
      let floor = 24;
      for (const block of blocks) {
        if (block.z !== -1 && (block.z > z + 76 || block.z + 276 < z)) continue;
        for (const b of block.roofs) {
          const dx = Math.max(0, Math.abs(x - b.x) - b.w);
          if (dx > 48) continue;
          const dz = Math.max(0, Math.abs(z - b.z) - b.l);
          if (dz > 48) continue;
          const d = Math.hypot(dx, dz);
          floor = Math.max(floor, b.top + 9 - Math.max(0, d - 3) * 3.6);
        }
      }
      return floor;
    },
    resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const scale = Math.min(
        window.devicePixelRatio || 1,
        2,
        Math.sqrt(2200000 / (width * height)),
      );
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      const ratio = Math.min(0.53, 640 / Math.max(width, height));
      rw = Math.max(1, Math.round(width * ratio));
      rh = Math.max(1, Math.round(height * ratio));
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, reflection);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        rw,
        rh,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null,
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, rw, rh);
      gl.bindFramebuffer(gl.FRAMEBUFFER, water);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        reflection,
        0,
      );
      gl.framebufferRenderbuffer(
        gl.FRAMEBUFFER,
        gl.DEPTH_ATTACHMENT,
        gl.RENDERBUFFER,
        depth,
      );
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.activeTexture(gl.TEXTURE0);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    paint({ pov, z, speed, turn, x, lift, time: t, free }: Pose) {
      if (!width || !height) return;
      const aspect = width / height;
      const compact = 1 - smooth((aspect - 0.62) / 0.64);
      // Pull back on tall screens to keep the Fox and Tribune in the same shot as the signs.
      const wide = !free
        ? Math.max(
            Math.exp(-(((z - 550) / 75) ** 2)),
            Math.exp(-(((z - 1460) / 85) ** 2)),
          )
        : 0;
      const f =
        0.804 -
        compact *
          (0.208 +
            0.21 * wide +
            (0.09 + Math.max(0, 0.53 - aspect) * 0.55) *
              Math.exp(-(((z - 550) / 55) ** 2)));
      const pitch =
        free?.pitch ??
        0.138 +
          0.05 * compact +
          (-0.041 + 0.187 * compact) * Math.exp(-(((z - 550) / 54) ** 2)) +
          lift * 0.025 +
          0.033 * Math.sin(z * 0.009) +
          0.355 * Math.exp(-(((z - 850) / 58) ** 2)) +
          0.43 * Math.exp(-(((z - 1680) / 102) ** 2)) +
          0.072 * Math.exp(-(((z + 65) / 75) ** 2)) -
          0.075 * Math.exp(-(((z - 240) / 64) ** 2)) +
          speed * 0.024;
      const yaw =
        free?.yaw ??
        Math.atan((avenue(z + 108) - avenue(z)) / 108) * 0.77 +
          0.018 * Math.sin(t * 0.29) -
          0.61 * Math.exp(-(((z - 1683) / 59) ** 2)) +
          -0.242 * Math.exp(-(((z + 65) / 137) ** 2)) +
          turn * 0.045 +
          (0.084 - 0.039 * compact) * Math.exp(-(((z - 550) / 69) ** 2)) +
          -0.53 * Math.exp(-(((z - 850) / 58) ** 2)) +
          0.192 * compact * Math.exp(-(((z - 1150) / 71) ** 2)) -
          (0.096 + 0.009 * compact) * Math.exp(-(((z - 1460) / 82) ** 2));
      const roll =
        (pov ? 0.11 : 0.045) * turn + speed * 0.053 * Math.sin(z * 0.018);
      const cx =
          free?.x ??
          avenue(z) +
            x * 9 +
            Math.sin(t * 0.52) * 0.94 +
            47 * Math.exp(-(((z + 65) / 113) ** 2)) +
            9.8 * Math.exp(-(((z - 130) / 82) ** 2)),
        cy =
          (free?.y ??
            altitude(z) +
              14 * Math.exp(-(((z - 334) / 39) ** 2)) +
              10 * Math.exp(-(((z - 1247) / 50) ** 2)) +
              lift * 6 +
              17 * Math.exp(-(((z - 1770) / 84) ** 2)) +
              33 * Math.exp(-(((z + 66) / 72) ** 2))) +
          Math.cos(t * 0.7) * 0.56;
      const haze =
        smooth((z - 390) / 610) * 0.35 + smooth((z - 1380) / 400) * 0.49;
      const setCamera = (s: typeof sky) => {
        gl.useProgram(s.p);
        gl.uniform4f(s.lens, aspect, f, yaw, pitch);
        gl.uniform3f(s.eye, cx, cy, z);
        gl.uniform2f(s.resolution, canvas.width, canvas.height);
        gl.uniform1i(s.reflection, 1);
        gl.uniform1f(s.plane, -1);
        gl.uniform4f(s.clock, t, roll, haze, free ? 1 : 0);
      };
      const inView = blocks.filter(
        (b) => b.z === -1 || (b.z < z + 797 && b.z + (free ? 990 : 238) >= z),
      );
      gl.bindFramebuffer(gl.FRAMEBUFFER, water);
      gl.viewport(0, 0, rw, rh);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (z < 430 || z > 1490 || free) {
        setCamera(world);
        gl.enable(gl.DEPTH_TEST);
        gl.enableVertexAttribArray(1);
        gl.enableVertexAttribArray(2);
        gl.disable(gl.BLEND);
        gl.uniform1i(world.reflection, 0);
        gl.uniform1f(world.plane, z > 1470 && z < 1935 ? 5.45 : 0);
        gl.uniform4f(world.model, 0, 0, 0, 0);
        gl.uniform1f(world.lights, 0);
        gl.uniform1f(world.scale, rh / 760);
        const shores = inView.filter((b) => b.z < 0 || Math.abs(b.z - z) < 460);
        for (const m of shores) draw(m.tris, false);
        gl.enable(gl.BLEND);
        gl.depthMask(false);
        gl.uniform1f(world.lights, 1);
        for (const m of shores) draw(m.lights, true);
        gl.depthMask(true);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.disableVertexAttribArray(1);
      gl.disableVertexAttribArray(2);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      setCamera(sky);
      gl.bindBuffer(gl.ARRAY_BUFFER, sheet.b);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      setCamera(world);
      gl.enable(gl.DEPTH_TEST);
      gl.enableVertexAttribArray(1);
      gl.enableVertexAttribArray(2);
      gl.uniform4f(world.model, 0, 0, 0, 0);
      gl.uniform1f(world.scale, canvas.height / 760);
      gl.uniform1f(world.lights, 0);
      for (const m of inView) draw(m.tris, false);
      const luminous = () => {
        gl.depthMask(false);
        gl.enable(gl.BLEND);
        gl.uniform1f(world.lights, 1);
      };
      luminous();
      for (const m of inView) draw(m.lights, true);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      if (pov) return { cx, cy, z, yaw, pitch, roll, f, width, height };
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(world.lights, 0);
      gl.uniform4f(
        world.model,
        Math.min(0.136, aspect * 0.234),
        -0.32 * turn +
          0.026 * Math.sin(t * 1.2) -
          0.12 * speed * Math.sin(0.018 * z),
        -0.226 + speed * 0.102 + 0.018 * Math.cos(t * 1.3),
        -0.23 * turn + 0.044 * Math.sin(t * 0.65),
      );
      gl.uniform4f(
        world.shift,
        x * Math.min(0.29, aspect * 0.273) + 0.01 * Math.cos(t * 0.8),
        -0.084 +
          compact * 0.041 +
          0.021 * Math.sin(t * 1.76) +
          lift * 0.106 +
          0.058 * speed,
        0,
        0,
      );
      gl.uniform1f(
        world.scale,
        (canvas.height / 790) * Math.min(1, aspect * 1.6),
      );
      draw(craft.tris, false);
      luminous();
      draw(craft.lights, true);
      gl.depthMask(true);
      return { cx, cy, z, yaw, pitch, roll, f, width, height };
    },
    dispose() {
      stopLoading();
      buffers.forEach((b) => gl.deleteBuffer(b));
      gl.deleteFramebuffer(water);
      gl.deleteRenderbuffer(depth);
      gl.deleteTexture(reflection);
      gl.deleteTexture(tex);
      gl.deleteProgram(world.p);
      gl.deleteProgram(sky.p);
    },
  };
}
