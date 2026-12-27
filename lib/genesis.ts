import { COLS, CRESCENT, RADIUS, RAMP, ROWS, TALL, WIDE, moon } from "@/lib/moon";

// How the Moon was made, in seven seconds: a burst of debris, a disk that turns
// around nothing, its fall, a ground that cools down, and a first month of
// sunlight that ends on the crescent of the page.
//
// Every character is an instance drawn by WebGL. Its whole path is a function of
// the time, worked out in the vertex shader: nothing is kept from frame to frame.
// Lengths are in em of the moon's own type, so the last frame lies exactly on it.

const START = -0.5;
const LANDING = 2.1; // the first characters reach the ground
const GROWTH = 1.9; // and the last ones, that much later
const SHOCK = 4.15;
const TEXT = 5;
const END = 6.7;

const VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec2 corner;
layout(location = 1) in vec4 seed;
layout(location = 2) in vec4 cell; // x, y, landing time, kind: 0 dust, 1 ground, 2 shock
layout(location = 3) in float day; // what the sun shows there: a place in the ramp, or -1

uniform float time;
uniform vec2 view;
uniform vec2 centre;
uniform float em;
uniform float outer;
uniform float tilt;
uniform float grown;

out vec3 uv;
out float ink;

const float R = ${RADIUS.toFixed(1)};
const float TAU = 6.2831853;
const float EYE = 80.0;
const float INNER = 19.0;

// Around the centre: the closer, the faster, as Kepler has it.
vec3 orbit(float r0, float pull) {
  float t = max(time, 0.0);
  float open = 1.0 - exp(-3.0 * t);
  float a = seed.y * TAU;
  a += 0.45 * sin(2.0 * a - 4.0 * log(r0)); // two arms, that the rotation winds up
  a += 240.0 * pow(r0, -1.5) * t - 2.5 * (1.0 - open) + 5.0 * pull;
  float r = mix(r0 * open, R * 0.4, pull);
  float high = (seed.z + seed.w - 1.0) * r0 * 0.1 * open * (1.0 - pull);
  return vec3(r * cos(a), high, r * sin(a));
}

vec3 turned(vec3 p) {
  float c = cos(tilt), s = sin(tilt);
  p = vec3(p.x, p.y * c + p.z * s, p.z * c - p.y * s);
  float k = cos(${CRESCENT.tilt}), q = sin(${CRESCENT.tilt});
  return vec3(p.x * k + p.y * q, p.y * k - p.x * q, p.z);
}

float seen(vec3 p, vec2 at) {
  if (p.z < 0.0 && length(at) < grown) return 0.0; // behind the moon
  float far = mix(0.25, 1.0, smoothstep(-outer, outer * 0.4, p.z));
  return far * (1.0 - smoothstep(EYE - 26.0, EYE - 8.0, p.z));
}

float glow(float r) {
  float flicker = abs(fract(seed.w * 7.0 + time * (0.4 + seed.z)) * 2.0 - 1.0);
  return clamp(pow(13.0 / max(r, 13.0), 1.3) * 0.8 + 0.28 * flicker, 0.0, 1.0);
}

// Where the characters crowd together, each one is smaller and gives less light.
float room(float pull) {
  float open = 1.0 - exp(-3.0 * max(time, 0.0));
  return mix(0.1, 1.0, open * open) * mix(1.0, 0.42, smoothstep(0.02, 0.35, pull));
}

void main() {
  vec2 at = vec2(0.0);
  float size = 1.0, alpha = 1.0, heat = 0.0, mark = 0.0, light = 0.0;

  if (cell.w < 0.5) {
    float begin = 1.7 + 1.2 * seed.x + 0.3 * seed.w;
    float p = clamp((time - begin) / (0.9 + 0.25 * seed.z), 0.0, 1.0);
    vec3 o = orbit(mix(INNER, outer, seed.x), p * p * p);
    float r = length(o.xz);
    vec3 q = turned(o);
    size = EYE / max(EYE - q.z, 8.0);
    at = q.xy * size;
    size *= mix(0.4, 1.0, 1.0 - exp(-3.0 * max(time, 0.0)));
    alpha = seen(q, at) * room(p * p * p);
    if (p >= 1.0 || (p > 0.0 && r < grown)) alpha = 0.0; // it is part of the moon now
    heat = glow(r);
    mark = heat * 15.99;
    light = 0.16 + 0.84 * heat;
  } else if (cell.w < 1.5) {
    float p = clamp((time - cell.z + 1.2) / 1.2, 0.0, 1.0);
    vec3 o = orbit(mix(INNER, outer * 0.7, seed.x), p * p * 0.6);
    vec3 q = turned(o);
    float near = EYE / max(EYE - q.z, 8.0);
    float down = smoothstep(0.3, 1.0, p);
    at = mix(q.xy * near, cell.xy, down);
    size = mix(near * mix(0.4, 1.0, 1.0 - exp(-3.0 * max(time, 0.0))), 1.0, down);
    alpha = mix(seen(q, at) * room(0.0), 1.0, down);
    if (p < 1.0) {
      heat = mix(glow(length(o.xz)), 1.0, down);
      mark = heat * 15.99;
      light = 0.16 + 0.84 * heat;
    } else {
      heat = exp(-1.9 * (time - cell.z));
      mark = max(heat * 15.99, day);
      light = max(mix(0.282, 1.0, heat), day < 0.0 ? 0.0 : 0.706);
    }
  } else {
    float s = time - ${SHOCK.toFixed(2)};
    float a = seed.y * TAU;
    float r = R + 62.0 * (0.45 + 0.55 * pow(seed.x, 0.3)) * (1.0 - exp(-1.5 * max(s, 0.0)));
    vec3 o = vec3(r * cos(a), (seed.z - 0.5) * 2.5, r * sin(a));
    if (seed.w > 0.8) { // some of it leaves on every side
      float u = seed.z * 2.0 - 1.0;
      o = r * 0.8 * vec3(sqrt(1.0 - u * u) * cos(a), u, sqrt(1.0 - u * u) * sin(a));
    }
    vec3 q = turned(o);
    size = EYE / max(EYE - q.z, 8.0);
    at = q.xy * size;
    alpha = s < 0.0 ? 0.0 : seen(q, at) * exp(-1.7 * s) * smoothstep(0.0, 0.12, s);
    mark = clamp(exp(-1.3 * s) * (0.35 + 0.65 * seed.x), 0.0, 1.0) * 15.99;
    light = mix(0.45, 1.0, smoothstep(0.0, 0.7, s)); // it leaves as a tight ring
  }

  // Before all this, there is a point.
  if (time < 0.0) {
    alpha = gl_InstanceID == 0 ? smoothstep(${START.toFixed(1)}, ${(START + 0.3).toFixed(1)}, time) : 0.0;
    at = vec2(0.0);
    size = 1.0;
    mark = 0.0;
    light = 1.0;
  }

  ink = light * alpha;
  uv = vec3(corner, floor(mark));
  vec2 px = centre + (at + (corner - 0.5) * vec2(${WIDE}, ${TALL}) * size) * em;
  gl_Position = alpha < 0.004 ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(px.x / view.x * 2.0 - 1.0, 1.0 - px.y / view.y * 2.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision mediump float;
precision mediump sampler2DArray;
uniform sampler2DArray type;
in vec3 uv;
in float ink;
out vec4 colour;
void main() {
  colour = vec4(texture(type, uv, -0.6).a * ink);
}`;

const clamp = (n: number) => Math.min(Math.max(n, 0), 1);
const smooth = (from: number, to: number, t: number) => {
  const k = clamp((t - from) / (to - from));
  return k * k * k * (k * (k * 6 - 15) + 10);
};
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** The ramp, one character on each layer, drawn as the page draws it. */
function letters(gl: WebGL2RenderingContext, family: string) {
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = size * WIDE;
  canvas.height = size * TALL;
  const c = canvas.getContext("2d", { willReadFrequently: true });
  if (!c) return false;
  c.font = `400 ${size}px ${family}`;
  c.fillStyle = "#fff";
  const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = c.measureText("H");
  const base = (canvas.height - up - down) / 2 + up;

  gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 6, gl.RGBA8, canvas.width, canvas.height, RAMP.length);
  for (let i = 0; i < RAMP.length; i++) {
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.fillText(RAMP[i], 0, base);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, canvas.width, canvas.height, 1, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  }
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return true;
}

function program(gl: WebGL2RenderingContext) {
  const made = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(made, shader);
  }
  gl.linkProgram(made);
  if (gl.getProgramParameter(made, gl.LINK_STATUS)) return made;
  console.warn("genesis:", gl.getProgramInfoLog(made), ...(gl.getAttachedShaders(made) ?? []).map((s) => gl.getShaderInfoLog(s)));
  return null;
}

/**
 * Plays over the top of the page and ends on `box`, the moon of the page.
 * Answers nothing when the browser cannot draw it.
 */
export function genesis(box: HTMLElement, family: string, on: { text: () => void; end: () => void }) {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, powerPreference: "high-performance" });
  const made = gl && program(gl);
  if (!gl || !made || !letters(gl, family)) return null;

  canvas.className = "genesis";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);

  // The ground first, one instance for each character of the moon, then the rest.
  const ground: { x: number; y: number; at: number }[] = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const x = (col + 0.5 - COLS / 2) * WIDE;
      const y = (row + 0.5 - ROWS / 2) * TALL;
      if (x * x + y * y < RADIUS * RADIUS) ground.push({ x, y, at: row * (COLS + 1) + col });
    }
  }
  const small = Math.min(innerWidth, innerHeight) < 600;
  const dust = small ? 9000 : 18000;
  const shock = small ? 1800 : 3600;
  const count = ground.length + dust + shock;
  const seeds = new Float32Array(count * 4).map(() => Math.random());
  const cells = new Float32Array(count * 4);
  const days = new Float32Array(count).fill(-1);
  ground.forEach(({ x, y }, i) => {
    const far = Math.hypot(x, y) / RADIUS;
    cells.set([x, y, LANDING + GROWTH * far ** 1.2 + Math.random() * 0.25, 1], i * 4);
  });
  for (let i = ground.length + dust; i < count; i++) cells[i * 4 + 3] = 2;

  const attribute = (place: number, size: number, data: Float32Array, each: number, use: number = gl.STATIC_DRAW) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, use);
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, size, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(place, each);
    return buffer;
  };
  attribute(0, 2, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 0);
  attribute(1, 4, seeds, 1);
  attribute(2, 4, cells, 1);
  const sun = attribute(3, 1, days, 1, gl.DYNAMIC_DRAW);

  gl.useProgram(made);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE); // where characters meet, it gets brighter
  const uniform = (name: string) => gl.getUniformLocation(made, name);
  const u = {
    time: uniform("time"),
    view: uniform("view"),
    centre: uniform("centre"),
    em: uniform("em"),
    outer: uniform("outer"),
    tilt: uniform("tilt"),
    grown: uniform("grown"),
  };

  let frame = 0;
  let last = 0;
  let time = START;
  let rate = 1;
  let told = false;

  const skip = () => {
    rate = 7;
  };
  const ways = ["wheel", "touchmove", "keydown", "pointerdown"] as const;

  function stop() {
    cancelAnimationFrame(frame);
    ways.forEach((way) => removeEventListener(way, skip));
    canvas.remove();
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }

  function draw(now: number) {
    if (!gl) return;
    time += Math.min((now - last) / 1000, 0.05) * rate;
    last = now;
    if (!told && time > TEXT) {
      told = true;
      on.text();
    }
    if (time >= END) {
      on.end();
      stop();
      return;
    }
    frame = requestAnimationFrame(draw);

    const k = Math.min(devicePixelRatio || 1, 2);
    const wide = canvas.clientWidth;
    const high = canvas.clientHeight;
    if (canvas.width !== Math.round(wide * k) || canvas.height !== Math.round(high * k)) {
      canvas.width = Math.round(wide * k);
      canvas.height = Math.round(high * k);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    // It is made large, in the middle of the window, then takes its place in the page.
    const place = box.getBoundingClientRect();
    const settle = smooth(SHOCK, END - 0.5, time);
    const real = parseFloat(getComputedStyle(box).fontSize);
    const em = real * mix(1.35, 1, settle) * mix(0.8, 1, smooth(-0.5, 2.6, time));
    const outer = Math.min(Math.max((Math.hypot(wide, high) / 2 / em) * 1.05, 42), 72);

    // The first month, and the ground that slows down with it.
    const month = smooth(SHOCK - 0.25, END - 0.15, time);
    const { day } = moon({
      phase: mix(Math.PI, CRESCENT.phase - Math.PI * 2, month),
      tilt: CRESCENT.tilt,
      turn: -5 * (1 - month),
    });
    ground.forEach(({ at }, i) => {
      days[i] = RAMP.indexOf(day[at]);
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, sun);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, days, 0, ground.length);

    gl.uniform1f(u.time, time);
    gl.uniform2f(u.view, wide, high);
    gl.uniform2f(
      u.centre,
      mix(wide / 2, place.left + place.width / 2, settle),
      mix(high / 2, place.top + scrollY + place.height / 2, settle),
    );
    gl.uniform1f(u.em, em);
    gl.uniform1f(u.outer, outer);
    gl.uniform1f(u.tilt, mix(0.1, wide < high ? 0.85 : 0.5, smooth(0, 2.8, time)));
    gl.uniform1f(u.grown, RADIUS * clamp((time - LANDING) / GROWTH) ** (1 / 1.2));
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
  }

  ways.forEach((way) => addEventListener(way, skip, { passive: true }));
  last = performance.now();
  frame = requestAnimationFrame(draw);
  return { stop };
}
