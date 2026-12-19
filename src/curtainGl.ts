// Draws both curtain halves on one canvas and opens them like cloth: the hem trails the rail,
// the fabric bunches towards its outer edge, the pleats deepen, then the bunch leaves the screen.
export const OPEN_SECONDS = 2.8;

const VERTEX = `attribute vec2 p; varying vec2 uv;
void main() { uv = vec2(p.x + 1.0, 1.0 - p.y) * 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAGMENT = `precision highp float;
varying vec2 uv;
uniform sampler2D cloth;
uniform float time;   // seconds since opening
uniform float band;   // gold border: share of the texture width
uniform float shown;  // gold border: share of one curtain half on screen

void main() {
  float s = uv.x < 0.5 ? uv.x * 2.0 : (1.0 - uv.x) * 2.0;  // 0 at the screen edge, 1 in the middle
  float lag = 0.42 * uv.y * uv.y;
  float p = clamp((time - lag) / 2.3, 0.0, 1.0);
  p = p < 0.5 ? 4.0 * p * p * p : 1.0 - pow(-2.0 * p + 2.0, 3.0) / 2.0;
  float moving = sin(p * 3.14159);

  float inner = 1.004 - 1.08 * p + moving * (0.016 * sin(uv.y * 9.0 - time * 6.0) + 0.03 * sin(uv.y * 3.0 - time * 2.5) * uv.y);
  float outer = min(0.0, inner - 0.3);
  if (s > inner) {
    float shadow = 0.62 * moving * (1.0 - smoothstep(0.0, 0.16, s - inner));
    gl_FragColor = vec4(0.0, 0.0, 0.0, shadow);
    return;
  }

  float width = max(inner - outer, 0.001);
  float v = clamp((s - outer) / width, 0.0, 1.0);
  float u = pow(v, 1.0 + 0.45 * moving);                 // the leading edge bunches first
  float x = u < 1.0 - shown ? u / (1.0 - shown) * (1.0 - band) : 1.0 - band + (u - 1.0 + shown) / shown * band;

  float gathered = clamp(1.0 - width, 0.0, 1.0);
  float fold = sin(u * 50.0 + sin(uv.y * 4.0) * 0.6);
  float light = 1.0 + gathered * (0.55 * fold - 0.18) + 0.12 * moving * fold;
  vec3 colour = texture2D(cloth, vec2(x, uv.y)).rgb * light;
  // depth: shade under the valance, at the hem, down the sides and along the leading edge
  colour *= mix(0.5, 1.0, smoothstep(0.03, 0.2, uv.y));
  colour *= mix(1.0, 0.6, smoothstep(0.76, 1.0, uv.y));
  colour *= mix(0.65, 1.0, smoothstep(0.0, 0.35, s));
  colour *= 1.0 - 0.35 * moving * smoothstep(0.82, 1.0, v);
  gl_FragColor = vec4(colour, 1.0);
}`;

export function drawCurtains(canvas: HTMLCanvasElement, src: string, bandScale: number, onReady: () => void) {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true });
  if (!gl) return null;

  const program = gl.createProgram()!;
  for (const [type, code] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const BAND = 0.135; // gold border width inside the artwork
  const image = new Image();
  let ready = false;
  let start = 0;
  let frame = 0;

  const draw = (now: number) => {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(canvas.clientWidth * scale);
    const height = Math.round(canvas.clientHeight * scale);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    const time = start ? Math.max(0, (now - start) / 1000) : 0;
    const borderPx = BAND * image.width * (height / image.height) * bandScale;
    gl.uniform1f(uniform("time"), time);
    gl.uniform1f(uniform("band"), BAND);
    gl.uniform1f(uniform("shown"), Math.min(borderPx / (width / 2), 0.4));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (start && time < OPEN_SECONDS) frame = requestAnimationFrame(draw);
  };
  const redraw = () => ready && !start && draw(0);

  image.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    ready = true;
    draw(0);
    onReady();
  };
  image.src = src;
  window.addEventListener("resize", redraw);

  return {
    open(delayMs: number) {
      if (!ready) {
        image.onload = null; // tapped before the art arrived: the plain halves slide instead
        return;
      }
      start = performance.now() + delayMs;
      frame = requestAnimationFrame(draw);
    },
    stop() {
      image.onload = null;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", redraw);
    },
  };
}
