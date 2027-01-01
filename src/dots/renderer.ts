const VERTEX_SHADER = `
attribute vec3 dot;   // x, y, size in CSS pixels
attribute vec4 tint;
uniform vec2 screen;
uniform float density;
varying vec4 color;
void main() {
  color = tint;
  gl_Position = vec4(dot.xy / screen * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
  gl_PointSize = max(1.0, dot.z * density);
}`;
const FRAGMENT_SHADER = `
precision mediump float;
varying vec4 color;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = color.a * (1.0 - smoothstep(0.38, 0.5, d));
  gl_FragColor = vec4(color.rgb * a, a);
}`;

const FLOAT_BYTES = 4;
const DOT_BYTES = 7 * FLOAT_BYTES;

/** Draws round dots with WebGL. Each dot is 7 numbers: x, y, size, red, green, blue, opacity. Null without WebGL. */
export function createRenderer(canvas: HTMLCanvasElement, dots: Float32Array) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false });
  if (!gl) return null;

  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX_SHADER], [gl.FRAGMENT_SHADER, FRAGMENT_SHADER]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("Dots can't be drawn:", gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, dots, gl.DYNAMIC_DRAW);
  for (const [name, length, offset] of [["dot", 3, 0], ["tint", 4, 3]] as const) {
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, length, gl.FLOAT, false, DOT_BYTES, offset * FLOAT_BYTES);
  }
  const screen = gl.getUniformLocation(program, "screen");
  const density = gl.getUniformLocation(program, "density");

  return {
    draw() {
      const scale = Math.min(devicePixelRatio, 2);
      const width = Math.round(canvas.clientWidth * scale);
      const height = Math.round(canvas.clientHeight * scale);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      gl.uniform2f(screen, canvas.clientWidth, canvas.clientHeight);
      gl.uniform1f(density, scale);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, dots);
      gl.drawArrays(gl.POINTS, 0, dots.length / 7);
    },
    destroy() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
