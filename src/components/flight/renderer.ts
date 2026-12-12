import { PerspectiveCamera, Frustum, Sphere, Vector3, Matrix4 } from "three";
import { miniature } from "./miniature";
import { localSigns, lightSigns } from "./signage";
import { addGlyphs } from "./landmarks";
import { tour, smooth, type Pose } from "./route";
import { elevation, type Survey } from "./avenues";
import { movers } from "./transit";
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
    transform: location("transform"),
    eye: location("eye"),
    lens: location("lens"),
    clock: location("clock"),
    model: location("model"),
    shift: location("shift"),
    plane: location("plane"),
    resolution: location("resolution"),
    reflection: location("reflection"),
    scale: location("scale"),
    ground: location("ground"),
    streets: location("streets"),
    skyline: location("skyline"),
    downtown: location("downtown"),
    lights: location("lights"),
  };
}

export function renderer(
  canvas: HTMLCanvasElement,
  repaint: () => void,
  map: Survey,
) {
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
  const move = movers();
  const traffic = [upload([]), upload([])];
  const sheet = upload([-1, -1, 3, -1, -1, 3]);
  const batch = (m: Mesh) => ({
    tris: upload(m.tris),
    lights: upload(m.lights),
  });
  const terrain = elevation(map.data);
  const blocks = city(map.data, terrain).map(({ mesh, x, z, radius }) => ({
    x,
    radius,
    ...batch(mesh),
    volume: new Sphere(new Vector3(x, 42, -z), 570),
    z,
    roofs: mesh.roofs,
  }));
  const surfaces = [map.ground, map.streets, null, map.downtown].map(
    (image, i) => {
      const texture = gl.createTexture();
      gl.activeTexture(gl.TEXTURE2 + i);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      if (image)
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          image,
        );
      else {
        const horizon = Uint8Array.from(
          map.data.subarray(113 * 73, 113 * 73 + 1536),
          (v) => Math.min(255, Math.round(v / 6)),
        );
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.LUMINANCE,
          768,
          2,
          0,
          gl.LUMINANCE,
          gl.UNSIGNED_BYTE,
          horizon,
        );
      }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return texture;
    },
  );
  gl.activeTexture(gl.TEXTURE0);
  const craft = batch(airframe(map.airframe));
  // Three.js camera and frustum drive the city, mirrored scene and visibility.
  // Local map north corresponds to negative Z in Three.
  const camera = new PerspectiveCamera(65, 1, 1.5, 19200);
  const transform = new Matrix4(),
    frustum = new Frustum();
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
  let pixels = 2200000;
  let town: ReturnType<typeof miniature> | undefined;
  return {
    simplify() {
      if (pixels <= 480000 || canvas.width * canvas.height <= 480000) return;
      pixels = Math.max(
        480000,
        Math.round(canvas.width * canvas.height * 0.54),
      );
      this.resize();
    },
    clearance(x: number, z: number) {
      let floor = Math.max(24, terrain(x, z) + 22);
      for (const block of blocks) {
        if (
          block.radius < 12000 &&
          block.x !== -7010 &&
          (Math.abs(x - block.x) > 550 || Math.abs(z - block.z) > 550)
        )
          continue;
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
        Math.sqrt(pixels / (width * height)),
      );
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      const ratio = Math.min(
        pixels < 1000000 ? 0.32 : 0.53,
        640 / Math.max(width, height),
      );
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
    pick(x: number, y: number) {
      return town?.hit(x, y);
    },
    paint(
      { pov, z: cursor, speed, turn, x, lift, time: t, free }: Pose,
      modelStop = -1,
      snap = false,
    ) {
      if (!width || !height) return;
      const aspect = width / height;
      const compact = 1 - smooth((aspect - 0.62) / 0.64);
      const onboard = tour(cursor);
      const cx = free?.x ?? onboard.cx + Math.sin(0.35 * t) * 1.3;
      const z = free ? cursor : onboard.z;
      const cy = (free?.y ?? onboard.cy) + Math.cos(t * 0.6) * 0.46;
      const pitch = free?.pitch ?? onboard.pitch + 0.014 * compact;
      const yaw = free?.yaw ?? onboard.yaw + 0.009 * Math.sin(t * 0.28);
      const roll =
        (pov ? 0.119 : 0.06) * turn + speed * 0.036 * Math.sin(t * 0.76);
      const f = 0.867 - compact * 0.277;
      if (modelStop >= 0) {
        town ??= miniature(gl, repaint);
        town.paint(t, modelStop, snap);
        // Keep a corresponding real-world camera for switching to free flight.
        return { cx, cy, z, yaw, pitch, roll, f, width, height };
      }
      const haze = smooth((cx + 7600) / 7290);
      camera.aspect = aspect;
      camera.fov = (2 * Math.atan(0.5 / f) * 180) / Math.PI;
      camera.position.set(cx, cy, -z);
      camera.rotation.set(-pitch, -yaw, -roll, "YXZ");
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      transform.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      );
      frustum.setFromProjectionMatrix(transform);
      const setCamera = (s: typeof sky) => {
        gl.useProgram(s.p);
        gl.uniform4f(s.lens, aspect, f, yaw, pitch);
        gl.uniformMatrix4fv(s.transform, false, transform.elements);
        gl.uniform3f(s.eye, cx, cy, z);
        gl.uniform2f(s.resolution, canvas.width, canvas.height);
        gl.uniform1i(s.reflection, 1);
        gl.uniform1i(s.ground, 2);
        gl.uniform1i(s.streets, 3);
        gl.uniform1i(s.skyline, 4);
        gl.uniform1i(s.downtown, 5);
        gl.uniform1f(s.plane, -1);
        gl.uniform4f(s.clock, t, roll, haze, free ? 1 : 0);
      };
      const inView = blocks.filter((b) => {
        if (b.radius > 12000) return true;
        const x = b.x - cx,
          d = b.z - z;
        if (Math.hypot(x, d) > b.radius + cy) return false;
        return b.x === -7010 || frustum.intersectsSphere(b.volume);
      });
      const dynamic = cx > -5800;
      if (dynamic) {
        const layers = move(t, cx, z);
        for (let i = 0; i < 2; i++) {
          gl.bindBuffer(gl.ARRAY_BUFFER, traffic[i].b);
          gl.bufferData(gl.ARRAY_BUFFER, layers[i], gl.DYNAMIC_DRAW);
          traffic[i].count = layers[i].length / 9;
        }
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, water);
      gl.viewport(0, 0, rw, rh);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (cx < -2500 || cx > -300 || z < 300 || free) {
        setCamera(world);
        gl.enable(gl.DEPTH_TEST);
        gl.enableVertexAttribArray(1);
        gl.enableVertexAttribArray(2);
        gl.disable(gl.BLEND);
        gl.uniform1i(world.reflection, 0);
        gl.uniform1f(world.plane, 0);
        gl.uniform4f(world.model, 0, 0, 0, 0);
        gl.uniform1f(world.lights, 0);
        gl.uniform1f(world.scale, rh / 760);
        const shores = inView.filter(
          (b) =>
            b.radius < 30000 &&
            (b.radius > 10000 || Math.hypot(b.x - cx, b.z - z) < 1090),
        );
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
      if (dynamic) draw(traffic[0], false);
      const luminous = () => {
        gl.depthMask(false);
        gl.enable(gl.BLEND);
        gl.uniform1f(world.lights, 1);
      };
      luminous();
      for (const m of inView) draw(m.lights, true);
      if (dynamic) draw(traffic[1], true);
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
      town?.dispose();
      stopLoading();
      buffers.forEach((b) => gl.deleteBuffer(b));
      gl.deleteFramebuffer(water);
      gl.deleteRenderbuffer(depth);
      gl.deleteTexture(reflection);
      surfaces.forEach((v) => gl.deleteTexture(v));
      gl.deleteTexture(tex);
      gl.deleteProgram(world.p);
      gl.deleteProgram(sky.p);
    },
  };
}
