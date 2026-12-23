// Now and then a drop leaves the name and falls down the whole page, behind the words.
// Places are in the page's own pixels; the canvas is a window on it that follows the scroll.
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const canvas = document.getElementById("fall"), gl = canvas.getContext("webgl2", { premultipliedAlpha: true, antialias: false })
  const MAX = 12, PULL = 1500, FASTEST = 1150
  const VERT = `#version 300 es
in vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }`
  const FRAG = `#version 300 es
precision highp float;
uniform vec4 drops[${MAX}]; uniform int count; uniform vec2 res; uniform float sharp;
out vec4 color;
// Distance to blood, and how round it is there.
vec2 near(vec2 p) {
  float d = 1e3, r = 8.;
  for (int i = 0; i < count; i++) {
    vec2 q = p - drops[i].xy; float s = drops[i].z, up = max(-q.y, 0.) / s;
    // A drop, drawn out behind by its speed.
    float e = length(vec2(q.x * (1. + up * .55), q.y / (q.y < 0. ? drops[i].w : 1.))) - s;
    if (e < d) { d = e; r = s; }
  }
  return vec2(d, r);
}
float panel(vec2 q, vec2 c, vec2 b, float soft) { vec2 d = abs(q - c) - b; return 1. - smoothstep(0., soft, length(max(d, 0.))); }
void main() {
  vec2 p = vec2(gl_FragCoord.x, res.y * sharp - gl_FragCoord.y) / sharp;
  vec2 m = near(p); float cover = clamp(.5 - m.x * sharp, 0., 1.);
  if (cover <= 0.) { color = vec4(0.); return; }
  vec2 g = vec2(near(p + vec2(1., 0.)).x - near(p - vec2(1., 0.)).x, near(p + vec2(0., 1.)).x - near(p - vec2(0., 1.)).x) * .5;
  float t = clamp(-m.x / m.y, 0., 1.);
  vec3 n = normalize(vec3(g * (1. - t) * vec2(1., -1.), sqrt(max(1. - (1. - t) * (1. - t), 0.)) + .06));
  vec3 r = reflect(vec3(0., 0., -1.), n), key = normalize(vec3(-.45, .55, .85));
  float fr = pow(1. - max(n.z, 0.), 5.);
  vec3 c = mix(vec3(.3, .004, .012), vec3(.13, .001, .005), t) * (max(dot(n, key), 0.) * .95 + .12);
  if (r.z > .02) {
    vec2 q = r.xy / r.z;
    float l = 3.4 * panel(q, vec2(-.75, .95), vec2(.5, .18), .14) + 1.4 * panel(q, vec2(1.25, .1), vec2(.07, .75), .14);
    c += vec3(1., .93, .88) * l * (.17 + .8 * fr);
  }
  c = pow(1. - exp(-c * 1.35), vec3(1. / 2.2));
  color = vec4(c * cover, cover);
}`

  if (gl) {
    const make = (kind, text) => {
      const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
      return s
    }
    const prog = gl.createProgram()
    gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog); gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const at = gl.getAttribLocation(prog, "a"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
    const u = {}
    for (const name of ["drops", "count", "res", "sharp"]) u[name] = gl.getUniformLocation(prog, name)
    const sharp = Math.min(devicePixelRatio || 1, 2), packed = new Float32Array(MAX * 4)
    let wide = 0, tall = 0, drops = [], empty = false, last = 0

    const measure = () => {
      wide = document.documentElement.clientWidth; tall = innerHeight
      canvas.width = Math.round(wide * sharp); canvas.height = Math.round(tall * sharp); gl.viewport(0, 0, canvas.width, canvas.height)
    }
    window.fall = (x, y, r) => { if (drops.length < MAX) drops.push({ x, y, r, v: 40 }) }
    function draw() {
      const shown = drops.filter(d => d.y > scrollY - 60 && d.y < scrollY + tall + 60)
      // Nothing in view: wipe it once, then leave it alone.
      if (!shown.length) { if (!empty) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); empty = true } return }
      empty = false
      shown.forEach((d, i) => packed.set([d.x, d.y - scrollY, d.r, 1.25 + d.v / FASTEST * 1.5], i * 4))
      gl.uniform4fv(u.drops, packed); gl.uniform1i(u.count, shown.length); gl.uniform2f(u.res, wide, tall); gl.uniform1f(u.sharp, sharp)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    function loop(now) {
      const dt = last ? Math.min(.05, (now - last) / 1000) : .016, end = document.documentElement.scrollHeight + 60; last = now
      for (const d of drops) { d.v = Math.min(FASTEST, d.v + PULL * dt); d.y += d.v * dt }
      drops = drops.filter(d => d.y < end)
      draw(); requestAnimationFrame(loop)
    }
    measure(); addEventListener("resize", measure); requestAnimationFrame(loop)
  }
}
