// The name in 3D: heavy letters standing on fangs, with blood pouring on them from the top of the
// page and running down. Two flat drawings, the letters and the sheet of blood, become distance
// fields; the shader gives them depth and joins them the way a liquid would. What drips from them
// goes on in fall.js, down to the end of the page.
const canvas = document.getElementById("blood")
const still = matchMedia("(prefers-reduced-motion: reduce)").matches
const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" })
const DEPTH = .4, PAD = .3, MAX = 16, POURS = 6
const noise = n => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v) }

// ---- drawing: one unit is about a letter wide, y goes up from the points of the fangs ----

function letters(c, h) {
  const s = .31, bar = .29, low = .2, fang = Math.min(.95, h * .36), tips = [], gap = .075
  let x = 0
  const box = (a, b, w, t) => c.rect(a, b, w, t)
  const leg = (a, top) => {
    c.moveTo(a, top); c.lineTo(a + s, top); c.lineTo(a + s, fang)
    c.bezierCurveTo(a + s, fang * .55, a + s * .72, fang * .2, a + s / 2, 0)
    c.bezierCurveTo(a + s * .28, fang * .2, a, fang * .55, a, fang)
    c.closePath(); tips.push([a + s / 2, 0, 1])
  }
  const draw = (w, f) => { c.beginPath(); f(x, w); c.fill(); x += w + gap }
  const mid = h * .47, thick = .27
  draw(.96, (x, w) => { leg(x, h); leg(x + w - s, h); box(x + s / 2, mid - thick / 2, w - s, thick) })
  draw(.76, (x, w) => {
    box(x, low, s, h - low); box(x, h - bar, w, bar); box(x, mid - thick / 2, w * .88, thick); box(x, low, w, thick)
    tips.push([x + w * .24, low, 0], [x + w * .86, low, 0])
  })
  draw(1.28, (x, w) => {
    leg(x, h); leg(x + w - s, h)
    const v = h * .4, t = s * 1.25
    c.moveTo(x, h); c.lineTo(x + t, h); c.lineTo(x + w / 2, v + (h - v) * .42); c.lineTo(x + w - t, h); c.lineTo(x + w, h)
    c.lineTo(x + w / 2 + .06, v); c.lineTo(x + w / 2 - .06, v); c.closePath()
  })
  c.beginPath()
  c.roundRect(x, low - .03, .98, h - low + .03, .4); c.roundRect(x + s, low + .24, .98 - 2 * s, h - low - .24 - bar, .17)
  c.fill("evenodd"); tips.push([x + .4, low - .03, 0]); x += .98 + gap
  c.beginPath()
  const bowl = h * .36
  c.roundRect(x, bowl, .92, h - bowl, [.34, .34, .34, 0]); c.roundRect(x + s, bowl + thick, .92 - 2 * s, h - bowl - thick - bar, .13)
  c.fill("evenodd"); c.beginPath(); leg(x, h - .1); c.fill(); x += .92 + gap
  draw(.94, (x, w) => { box(x, h - bar, w, bar); leg(x + w / 2 - s / 2, h) })
  draw(1.04, (x, w) => {
    const v = h * .5, m = x + w / 2, r = s / 2
    leg(m - r, v)
    c.moveTo(x, h); c.lineTo(x + s * 1.1, h); c.lineTo(m, v + .24); c.lineTo(x + w - s * 1.1, h); c.lineTo(x + w, h)
    c.lineTo(m + r, v - .16); c.lineTo(m - r, v - .16); c.closePath()
  })
  // Where a stream from above lands on something: H, E, M, O, T, Y.
  const pours = [.17, 1.36, 2.02, 3.72, 5.32, x - gap - .2]
  return { tips, pours, width: x - gap }
}

// Most points have blood running all the way to them; on the others it stopped on the way.
const bleeds = i => noise(i + 70) > .12

// A sheet hanging from the top: one run over each point, shorter ones between.
function sheet(c, top, width, tips) {
  const h = top, runs = tips.map(([x, y, fang], i) => bleeds(i) ? [x + (noise(i + 11) - .5) * .09, y - .3, (fang ? .075 : .06) + noise(i) * .045]
    : [x + (noise(i + 11) - .5) * .12, top - (top - y) * (.25 + noise(i + 3) * .4), .045 + noise(i) * .05])
  for (let i = 0, x = .08; x < width; i++, x += .15 + noise(i + 40) * .17)
    if (runs.every(r => Math.abs(r[0] - x) > .15)) runs.push([x, top - .5 - noise(i + 7) ** 1.6 * h * .6, .038 + noise(i + 90) * .04])
  runs.sort((a, b) => a[0] - b[0])
  c.beginPath(); c.moveTo(-1, h + 1); c.lineTo(-1, top - .2)
  let from = -1
  runs.forEach(([x, y, r], i) => {
    const next = runs[i + 1]?.[0] ?? width + 1, web = top - .1 - noise(i + 60) * .22, after = top - .1 - noise(i + 61) * .22
    const l = (from + x) / 2, n = (x + next) / 2
    c.bezierCurveTo((l + x - r) / 2, web, x - r, web, x - r, Math.max(web - .22, y + r))
    c.lineTo(x - r, y + r); c.arc(x, y + r, r, Math.PI, 0, false); c.lineTo(x + r, Math.max(after - .22, y + r))
    c.bezierCurveTo(x + r, after, (n + x + r) / 2, after, n, after)
    from = x
  })
  c.lineTo(width + 1, h + 1); c.closePath(); c.fill()
}

// ---- distance fields ----

function pass(f, at, step, n, d, v, z) {
  for (let q = 0; q < n; q++) d[q] = f[at + q * step]
  let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20
  for (let q = 1; q < n; q++) {
    let s
    do { const r = v[k]; s = (d[q] - d[r] + q * q - r * r) / (q - r) / 2 } while (s <= z[k] && --k > -1)
    v[++k] = q; z[k] = s; z[k + 1] = 1e20
  }
  k = 0
  for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; f[at + q * step] = d[r] + (q - r) ** 2 }
}
function field(alpha, w, h) {
  const out = new Float32Array(w * h), inn = new Float32Array(w * h), n = Math.max(w, h)
  const d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1)
  for (let i = 0; i < w * h; i++) {
    const a = alpha[i * 4 + 3] / 255
    out[i] = a === 1 ? 0 : a === 0 ? 1e10 : Math.max(0, .5 - a) ** 2
    inn[i] = a === 0 ? 0 : a === 1 ? 1e10 : Math.max(0, a - .5) ** 2
  }
  for (const f of [out, inn]) {
    for (let x = 0; x < w; x++) pass(f, x, w, h, d, v, z)
    for (let y = 0; y < h; y++) pass(f, y * w, 1, w, d, v, z)
  }
  for (let i = 0; i < w * h; i++) out[i] = Math.sqrt(out[i]) - Math.sqrt(inn[i])
  // The steps of the drawing's own dots would show as lines on the sides.
  for (let k = 0; k < 6; k++) for (const step of [1, w]) {
    for (let i = step; i < w * h - step; i++) { inn[i] = (out[i - step] + 2 * out[i] + out[i + step]) / 4 }
    for (let i = step; i < w * h - step; i++) out[i] = inn[i]
  }
  return out
}

// ---- shader ----

const VERT = `#version 300 es
in vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }`
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D shapes; uniform vec2 org, size, res, view, eye; uniform float unit, top, grow, dist;
uniform vec4 tips[${MAX}]; uniform float fangs[${MAX}]; uniform vec3 pours[${POURS}]; uniform int count; uniform float ceil_, time;
out vec4 color;
const float D = ${DEPTH.toFixed(3)}, R = .035;
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
vec2 shape(vec2 p) {
  vec2 uv = (p - org) / size, c = clamp(uv, .002, .998);
  return texture(shapes, c).rg + length((uv - c) * size);
}
// x: bone, y: blood
vec2 map(vec3 p) {
  vec2 s = shape(p.xy);
  float thin = 1., wet = 1e3, z = p.z + D * .5;
  for (int i = 0; i < count; i++) {
    float x = p.x - tips[i].x, ax = abs(x);
    if (ax > .42) { wet = min(wet, ax - .16); continue; }
    if (fangs[i] > 0.) thin = min(thin, mix(.1 + .9 * sqrt(clamp((p.y + .02) / .85, 0., 1.)), 1., smoothstep(.17, .3, ax)));
    float y = p.y - tips[i].y - .03, len = tips[i].z, r = tips[i].w, k = clamp(-y / len, 0., 1.);
    float strand = length(vec3(x, y + k * len, z)) - r * mix(1., .42, sin(k * 2.6));
    float bead = length(vec3(x, (y + len) * .82, z)) - r * 1.12;
    wet = min(wet, smin(strand, bead, .05));
  }
  // Streams from the top of the page: wide where they leave it, thin in the air, spread where they land.
  if (p.y > top - .25) for (int i = 0; i < ${POURS}; i++) {
    float up = p.y - pours[i].z, x = p.x - pours[i].x - .018 * sin(p.y * 4.5 + time * 2.2 + float(i) * 2.);
    float r = pours[i].y * (1. + .16 * sin(p.y * 9. + time * 5. + float(i))) + .2 * exp(-(ceil_ - p.y) * 7.) + .06 * exp(-max(p.y - top, 0.) * 9.);
    wet = min(wet, (length(vec3(x, min(up, 0.), z)) - r) * .8);
  }
  float in1 = 1. - clamp(-s.x / .16, 0., 1.);
  float half_ = (D * .5 + .045 * (1. - in1 * in1)) * thin;
  vec2 w = vec2(s.x + R, abs(z) - half_ + R);
  float bone = min(max(w.x, w.y), 0.) + length(max(w, 0.)) - R;
  float g = shape(vec2(p.x + z * .05 + .022 * sin(p.y * 2.7 + p.x * 1.9) + .008 * sin(p.y * 8.3 + p.x * 4.), top - (top - p.y) / grow)).g;
  float coat = smax(bone - .012 - .034 * smoothstep(0., .07, -g), g, .05);
  return vec2(bone, smin(coat, wet, .09));
}
float scene(vec3 p) { vec2 m = map(p); return min(m.x, m.y); }
float panel(vec2 q, vec2 c, vec2 b, float soft) { vec2 d = abs(q - c) - b; return 1. - smoothstep(0., soft, length(max(d, 0.))); }
vec3 room(vec3 d, float soft) {
  vec3 c = mix(vec3(.05, .012, .018), vec3(.2, .14, .13), smoothstep(-.4, 1., d.y));
  if (d.z > .02) {
    vec2 q = d.xy / d.z;
    c += vec3(1., .95, .9) * 3.4 * panel(q, vec2(-.75, .85), vec2(.5, .16), soft);
    c += vec3(1., .9, .86) * 1.5 * panel(q, vec2(1.25, .1), vec2(.07, .75), soft);
    c += vec3(1., .6, .55) * .5 * panel(q, vec2(-.2, -1.5), vec2(1., .12), soft);
  }
  return c;
}
void main() {
  vec2 px = vec2(gl_FragCoord.x, gl_FragCoord.y) / unit;
  vec3 at = vec3(px.x + view.x, px.y + view.y, 0.), ro = vec3(eye, dist), rd = normalize(at - ro);
  vec3 ground = vec3(.0275, .0157, .0196);
  if (at.y < -1.1) { color = vec4(ground, 1.); return; }
  float t = (.2 - ro.z) / rd.z, end = (-D - .2 - ro.z) / rd.z, near = 1e3, tn = t, e = .55 / unit;
  bool hit = false;
  for (int i = 0; i < 80; i++) {
    float d = scene(ro + rd * t);
    if (d < near) { near = d; tn = t; }
    if (d < e * .5) { hit = true; break; }
    t += d * .8; if (t > end) break;
  }
  float cover = hit ? 1. : clamp(1. - near / (e * 2.), 0., 1.);
  if (cover <= 0.) { color = vec4(ground, 1.); return; }
  vec3 p = ro + rd * (hit ? t : tn), n = vec3(0.);
  vec2 k = vec2(1., -1.);
  n = normalize(k.xyy * scene(p + k.xyy * .009) + k.yyx * scene(p + k.yyx * .009) + k.yxy * scene(p + k.yxy * .009) + k.xxx * scene(p + k.xxx * .009));
  vec2 m = map(p);
  float red = smoothstep(-.004, .004, m.x - m.y), ao = 1.;
  ao -= .9 * max(0., .07 - scene(p + n * .07)) / .07 * .5;
  ao -= .9 * max(0., .22 - scene(p + n * .22)) / .22 * .5;
  vec3 key = normalize(vec3(-.45, .55, .85)), r = reflect(rd, n);
  float dif = max(dot(n, key), 0.), back = p.z < 0. ? exp(p.z * 4.6) : 1., fr = pow(1. - max(dot(n, -rd), 0.), 5.);
  vec3 bone = vec3(1., .84, .72) * (dif * 1.35 + .1 + .1 * n.y) * mix(.35, 1., ao) + vec3(.35, .05, .06) * (1. - ao) * .22;
  bone += room(r, .9) * (.035 + .3 * fr) * ao;
  // Thin blood lets some light through; its thickness shows as depth of colour.
  float thick = clamp((m.x - m.y) / .06, 0., 1.);
  vec3 blood = mix(vec3(.33, .004, .012), vec3(.15, .001, .005), thick) * (dif * .95 + .1) * mix(.4, 1., ao);
  blood += max(room(r, .12) - .16, 0.) * (.17 + .8 * fr) * mix(.5, 1., ao);
  vec3 c = mix(bone, blood, red) * mix(.16, 1., back);
  c = pow(1. - exp(-c * 1.35), vec3(1. / 2.2));
  color = vec4(mix(ground, c, cover), 1.);
}`

function build() {
  const make = (kind, text) => {
    const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
    return s
  }
  const p = gl.createProgram()
  gl.attachShader(p, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p); gl.useProgram(p)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const a = gl.getAttribLocation(p, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
  return name => gl.getUniformLocation(p, name)
}

let u, word, sharp = Math.min(devicePixelRatio || 1, 2), wide = 0, tall = 0
const eye = { x: 0, y: 0, tx: 0, ty: 0 }

function size() {
  wide = canvas.clientWidth; tall = canvas.clientHeight
  const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true })
  // All of it shows: under the top of the page, above the words, with room for what hangs from it.
  const width = 7.33, words = document.querySelector(".hero h1").getBoundingClientRect().top + scrollY
  const slim = wide <= 640, over = slim ? 44 : Math.max(64, words * .15), room = words - over
  const unit = Math.min(wide * (wide < 700 ? .9 : .7) / width, room / 2.1), h = Math.max(1.4, Math.min(slim ? 3.6 : 2.7, room / unit - .7))
  const above = over + Math.max(0, room - (h + .7) * unit) * .35
  const scale = 1800 / (width + 2 * PAD), w = 1800, rows = Math.ceil((h + 2 * PAD) * scale)
  pen.canvas.width = w; pen.canvas.height = rows
  const read = f => {
    pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, w, rows)
    // Row 0 is the lowest, as the texture wants it.
    pen.setTransform(scale, 0, 0, scale, PAD * scale, PAD * scale)
    const got = f(); return [got, field(pen.getImageData(0, 0, w, rows).data, w, rows)]
  }
  const [{ tips, pours, width: real }, bone] = read(() => letters(pen, h))
  const [, wet] = read(() => sheet(pen, h, real, tips))
  const both = new Float32Array(w * rows * 2)
  for (let i = 0; i < w * rows; i++) { both[i * 2] = bone[i] / scale; both[i * 2 + 1] = wet[i] / scale }
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, w, rows, 0, gl.RG, gl.FLOAT, both)
  word = { tips, pours, width: real, h, unit, x: -(wide / unit - real) / 2, y: h + above / unit - tall / unit, ceil: h + above / unit }
  gl.uniform2f(u("org"), -PAD, -PAD); gl.uniform2f(u("size"), w / scale, rows / scale)
  gl.uniform1f(u("top"), h); gl.uniform1f(u("ceil_"), word.ceil); gl.uniform1i(u("count"), tips.length); gl.uniform1f(u("dist"), 7)
  resolution()
}
function resolution() {
  canvas.width = Math.round(wide * sharp); canvas.height = Math.round(tall * sharp)
  gl.viewport(0, 0, canvas.width, canvas.height)
  gl.uniform2f(u("res"), canvas.width, canvas.height)
  gl.uniform1f(u("unit"), word.unit * sharp)
  gl.uniform2f(u("view"), word.x, word.y)
}

const turns = []
const ease = x => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3
function draw(s) {
  const tips = new Float32Array(MAX * 4), fangs = new Float32Array(MAX), pours = new Float32Array(POURS * 3)
  const ex = word.width / 2 + eye.x * 1.5, ey = word.h * .3 + eye.y * .8
  word.tips.forEach(([x, y, fang], i) => {
    const every = 9 + noise(i + 20) * 9, turn = Math.floor((s + noise(i + 30) * every) / every), at = (s + noise(i + 30) * every) % every, on = bleeds(i) ? ease((s - 2.8 - noise(i) * .8) / 1.2) : 0
    const r = (fang ? .058 : .046) * on, rest = .1 + noise(i + 50) * .32, swell = at / every
    // It fills up slowly, lets go, and the thread springs back.
    const back = Math.exp(-at * 5) * .22
    tips.set([x, y, Math.max(.01, (rest + swell ** 3 * .22 + back * (s > every ? 1 : 0)) * on), Math.max(.0001, r * (.82 + .3 * swell))], i * 4)
    fangs[i] = fang
    // Each time round, a drop leaves; from there on it belongs to the page.
    if (s > 4 && turns[i] !== undefined && turn !== turns[i]) {
      const far = 7 / (7 + DEPTH / 2), from = y - rest - .22
      window.fall?.((ex + (x - ex) * far - word.x) * word.unit, tall - (ey + (from - ey) * far - word.y) * word.unit, r * .95 * word.unit)
    }
    turns[i] = turn
  })
  word.pours.forEach((x, i) => {
    const down = Math.min(1, Math.max(0, (s - .1 - noise(i + 5) * .7) / .55)) ** 2
    pours.set([x, .034 + noise(i + 15) * .03, word.ceil + .3 - (word.ceil + .3 - word.h) * down], i * 3)
  })
  gl.uniform4fv(u("tips"), tips); gl.uniform1fv(u("fangs"), fangs); gl.uniform3fv(u("pours"), pours)
  gl.uniform1f(u("grow"), Math.max(.02, ease((s - .7) / 3.2))); gl.uniform1f(u("time"), s)
  gl.uniform2f(u("eye"), ex, ey)
  gl.drawArrays(gl.TRIANGLES, 0, 3)
}

let seen = true, last = 0, slow = 0, clock = 0
// Out of sight it is not drawn, but it keeps dripping: drops still pass further down the page.
function drip() {
  word.tips.forEach(([x], i) => {
    const every = 9 + noise(i + 20) * 9, turn = Math.floor((clock + noise(i + 30) * every) / every)
    if (clock > 4 && bleeds(i) && turn !== turns[i]) window.fall?.((x - word.x) * word.unit, tall - (-.4 - word.y) * word.unit, .05 * word.unit)
    turns[i] = turn
  })
}
function loop(now) {
  const gone = last ? now - last : 16; last = now
  clock += Math.min(gone, 50) / 1000
  // A machine that cannot keep up gets fewer dots rather than fewer frames.
  slow = gone > 26 ? slow + 1 : Math.max(0, slow - .25)
  if (slow > 14 && sharp > .75) { sharp = Math.max(.75, sharp * .8); slow = 0; resolution() }
  eye.x += (eye.tx - eye.x) * .06; eye.y += (eye.ty - eye.y) * .06
  if (seen) draw(clock); else { slow = 0; drip() }
  requestAnimationFrame(loop)
}
if (gl) {
  u = build(); size()
  if (still) draw(20)
  else {
    addEventListener("pointermove", e => { eye.tx = e.clientX / innerWidth * 2 - 1; eye.ty = 1 - e.clientY / innerHeight * 2 }, { passive: true })
    new IntersectionObserver(e => { seen = e[0].isIntersecting }).observe(canvas)
    requestAnimationFrame(loop)
  }
  let wait
  addEventListener("resize", () => {
    clearTimeout(wait)
    wait = setTimeout(() => { if (canvas.clientWidth !== wide || canvas.clientHeight !== tall) { size(); if (still) draw(20) } }, 120)
  })
} else document.documentElement.classList.add("flat")
