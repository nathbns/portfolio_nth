// A word of the headline in wet blood. Its letters swell like a liquid held by its skin: the height
// solves the same equation as a soap film, so it is round everywhere, with no ridge. The light is
// the one of the name above (hero.js, which also lends `field`, `eye` and `still`).
// It is a function so that its own `draw` and `loop` do not replace those of hero.js.
(() => {
  const word = document.querySelector(".wet"), canvas = document.createElement("canvas")
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, antialias: false }), PAD = .12, HANG = .36, EM = 150
  const VERT = `#version 300 es
in vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }`
  const FRAG = `#version 300 es
precision highp float;
uniform sampler2D skin; uniform vec2 res, size, eye; uniform float time;
out vec4 color;
float panel(vec2 q, vec2 c, vec2 b, float soft) { vec2 d = abs(q - c) - b; return 1. - smoothstep(0., soft, length(max(d, 0.))); }
void main() {
  // Places are in ems, from the top left.
  vec2 uv = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y) / res, p = uv * size, e = vec2(1.5 / ${EM}., 0.);
  float cover = clamp(.5 - texture(skin, uv).g * res.y / size.y, 0., 1.);
  if (cover <= 0.) { color = vec4(0.); return; }
  float u = max(texture(skin, uv).r, 0.), h = sqrt(u + 2e-5);
  vec2 g = vec2(texture(skin, uv + e.xy / size).r - texture(skin, uv - e.xy / size).r, texture(skin, uv + e.yx / size).r - texture(skin, uv - e.yx / size).r) / (2. * e.x) / (2. * h);
  // It creeps slowly downwards under its skin.
  float s = p.y * 13. - time * .55;
  g += vec2(sin(s + p.x * 9.) + sin(s * 1.7 - p.x * 15. + 2.), cos(s * 1.2 + p.x * 6.) + sin(s * .6 + p.x * 19.)) * .085 * smoothstep(0., .05, h);
  vec3 n = normalize(vec3(-g.x, g.y, 1.5)), rd = normalize(vec3((uv.x - .5) * .35 - eye.x * .16, (.5 - uv.y) * .2 - eye.y * .12, -1.)), r = reflect(rd, n);
  float fr = pow(1. - max(dot(n, -rd), 0.), 5.), dif = max(dot(n, normalize(vec3(-.45, .55, .85))), 0.);
  float thick = clamp(h / .085, 0., 1.);
  vec3 c = mix(vec3(.3, .003, .01), vec3(.42, .003, .013), thick) * (dif * dif * 1.25 + .05);
  c += mix(vec3(.04, .004, .008), vec3(.22, .05, .05), smoothstep(-.4, 1., r.y)) * (.06 + .5 * fr);
  if (r.z > .02) {
    vec2 q = r.xy / r.z;
    c += (vec3(1., .95, .9) * 3.4 * panel(q, vec2(-.55, .85), vec2(.6, .3), .12) + vec3(1., .9, .86) * 1.5 * panel(q, vec2(1.25, .1), vec2(.07, .75), .14)
      ) * (.3 + .76 * fr);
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
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
    const u = name => gl.getUniformLocation(prog, name)
    let seen = true, em = 0, time = 0, last = 0

    function shape() {
      const css = getComputedStyle(word), box = word.getBoundingClientRect(), text = word.firstChild, range = document.createRange()
      em = parseFloat(css.fontSize)
      const k = EM / em, w = Math.ceil((box.width / em + 2 * PAD) * EM), h = Math.ceil((box.height / em + 2 * PAD + HANG) * EM)
      const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true })
      pen.canvas.width = w; pen.canvas.height = h; pen.font = `${css.fontWeight} ${EM}px ${css.fontFamily}`
      // Each letter where the page has put it.
      for (let i = 0; i < text.length; i++) {
        range.setStart(text, i); range.setEnd(text, i + 1)
        const r = range.getBoundingClientRect()
        pen.fillText(text.data[i], (r.left - box.left) * k + PAD * EM, (r.top - box.top) * k + PAD * EM + pen.measureText("x").fontBoundingBoxAscent)
      }
      // What runs from under them: letter, place across it, half width, length; it swells at its end.
      for (const [i, x, r, long] of [[0, .27, .034, .2], [0, .66, .026, .1], [2, .47, .036, .33], [3, .4, .026, .12], [4, .77, .034, .24]]) {
        range.setStart(text, i); range.setEnd(text, i + 1)
        const b = range.getBoundingClientRect(), base = (b.top - box.top) * k + PAD * EM + pen.measureText("x").fontBoundingBoxAscent, c = (b.left - box.left + b.width * x) * k + PAD * EM, q = r * EM, top = base - .05 * EM, end = base + long * EM
        pen.beginPath(); pen.moveTo(c - q * 2.6, top)
        pen.bezierCurveTo(c - q, top + .06 * EM, c - q * .75, top + .08 * EM, c - q * .75, end - q * 2.4)
        pen.bezierCurveTo(c - q * .75, end - q * 1.4, c - q * 1.15, end - q * 1.2, c - q * 1.15, end - q * .4)
        pen.arc(c, end - q * .4, q * 1.15, Math.PI, 0, true)
        pen.bezierCurveTo(c + q * 1.15, end - q * 1.2, c + q * .75, end - q * 1.4, c + q * .75, end - q * 2.4)
        pen.bezierCurveTo(c + q * .75, top + .08 * EM, c + q, top + .06 * EM, c + q * 2.6, top); pen.fill()
      }
      const data = pen.getImageData(0, 0, w, h).data, skin = new Float32Array(w * h), both = new Float32Array(w * h * 2), inside = []
      for (let i = w; i < w * h - w; i++) if (data[i * 4 + 3] > 127) inside.push(i)
      for (let n = 0; n < 90; n++) for (const i of inside) skin[i] += 1.8 * ((skin[i - 1] + skin[i + 1] + skin[i - w] + skin[i + w] + 2) / 4 - skin[i])
      const edge = field(data, w, h)
      for (let i = 0; i < w * h; i++) { both[i * 2] = skin[i] / EM / EM; both[i * 2 + 1] = edge[i] / EM }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, w, h, 0, gl.RG, gl.FLOAT, both)
      const sharp = Math.min(devicePixelRatio || 1, 2) * em / EM
      canvas.width = Math.round(w * sharp); canvas.height = Math.round(h * sharp)
      canvas.style.cssText = `width: ${w / EM}em; height: ${h / EM}em; left: ${-PAD}em; top: ${-PAD}em`
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(u("res"), canvas.width, canvas.height); gl.uniform2f(u("size"), w / EM, h / EM)
      draw()
    }
    const where = { eye: u("eye"), time: u("time") }
    function draw() { gl.uniform2f(where.eye, eye.x, eye.y); gl.uniform1f(where.time, time); gl.drawArrays(gl.TRIANGLES, 0, 3) }
    function loop(now) {
      time += last ? Math.min(.05, (now - last) / 1000) : 0; last = now
      if (seen) draw()
      requestAnimationFrame(loop)
    }
    // Without this a texture of whole floats is not smoothed; the plain red word stays then.
    if (gl.getExtension("OES_texture_float_linear")) document.fonts.load("650 62px Geist", word.textContent).then(() => {
      canvas.setAttribute("aria-hidden", "true"); shape(); word.append(canvas); word.classList.add("on")
      addEventListener("resize", () => { if (parseFloat(getComputedStyle(word).fontSize) !== em) shape() })
      if (still) return
      new IntersectionObserver(e => { seen = e[0].isIntersecting }).observe(word)
      requestAnimationFrame(loop)
    })
  }
})()
