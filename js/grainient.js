/*
 * Grainient — vanilla-JS / WebGL2 port of the React Bits "Grainient" background.
 * Original component: https://reactbits.dev (David Haz). Ported to plain JS with
 * raw WebGL2 (no OGL, no build step) so it works in a static HTML site.
 *
 * Usage:
 *   Grainient(document.getElementById('bg'), { color1: '#FF9FFC', ... });
 * Every prop from the React component is supported with the same names/defaults.
 */
(function (global) {
  'use strict';

  function hexToRgb(hex) {
    var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return [1, 1, 1];
    return [
      parseInt(result[1], 16) / 255,
      parseInt(result[2], 16) / 255,
      parseInt(result[3], 16) / 255
    ];
  }

  var vertex = '#version 300 es\n' +
    'in vec2 position;\n' +
    'void main() { gl_Position = vec4(position, 0.0, 1.0); }\n';

  var fragment = '#version 300 es\n' +
'precision highp float;\n' +
'uniform vec2 iResolution;\n' +
'uniform float iTime;\n' +
'uniform float uTimeSpeed;\n' +
'uniform float uColorBalance;\n' +
'uniform float uWarpStrength;\n' +
'uniform float uWarpFrequency;\n' +
'uniform float uWarpSpeed;\n' +
'uniform float uWarpAmplitude;\n' +
'uniform float uBlendAngle;\n' +
'uniform float uBlendSoftness;\n' +
'uniform float uRotationAmount;\n' +
'uniform float uNoiseScale;\n' +
'uniform float uGrainAmount;\n' +
'uniform float uGrainScale;\n' +
'uniform float uGrainAnimated;\n' +
'uniform float uContrast;\n' +
'uniform float uGamma;\n' +
'uniform float uSaturation;\n' +
'uniform vec2 uCenterOffset;\n' +
'uniform float uZoom;\n' +
'uniform vec3 uColor1;\n' +
'uniform vec3 uColor2;\n' +
'uniform vec3 uColor3;\n' +
'uniform float uLightMode;\n' +
'out vec4 fragColor;\n' +
'#define S(a,b,t) smoothstep(a,b,t)\n' +
'mat2 Rot(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}\n' +
'vec2 hash(vec2 p){p=vec2(dot(p,vec2(2127.1,81.17)),dot(p,vec2(1269.5,283.37)));return fract(sin(p)*43758.5453);}\n' +
'float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.0-2.0*f);float n=mix(mix(dot(-1.0+2.0*hash(i+vec2(0.0,0.0)),f-vec2(0.0,0.0)),dot(-1.0+2.0*hash(i+vec2(1.0,0.0)),f-vec2(1.0,0.0)),u.x),mix(dot(-1.0+2.0*hash(i+vec2(0.0,1.0)),f-vec2(0.0,1.0)),dot(-1.0+2.0*hash(i+vec2(1.0,1.0)),f-vec2(1.0,1.0)),u.x),u.y);return 0.5+0.5*n;}\n' +
'void mainImage(out vec4 o, vec2 C){\n' +
'  float t=iTime*uTimeSpeed;\n' +
'  vec2 uv=C/iResolution.xy;\n' +
'  float ratio=iResolution.x/iResolution.y;\n' +
'  vec2 tuv=uv-0.5+uCenterOffset;\n' +
'  tuv/=max(uZoom,0.001);\n' +
'  float degree=noise(vec2(t*0.1,tuv.x*tuv.y)*uNoiseScale);\n' +
'  tuv.y*=1.0/ratio;\n' +
'  tuv*=Rot(radians((degree-0.5)*uRotationAmount+180.0));\n' +
'  tuv.y*=ratio;\n' +
'  float frequency=uWarpFrequency;\n' +
'  float ws=max(uWarpStrength,0.001);\n' +
'  float amplitude=uWarpAmplitude/ws;\n' +
'  float warpTime=t*uWarpSpeed;\n' +
'  tuv.x+=sin(tuv.y*frequency+warpTime)/amplitude;\n' +
'  tuv.y+=sin(tuv.x*(frequency*1.5)+warpTime)/(amplitude*0.5);\n' +
'  vec3 colLav=uColor1;\n' +
'  vec3 colOrg=uColor2;\n' +
'  vec3 colDark=uColor3;\n' +
'  float b=uColorBalance;\n' +
'  float s=max(uBlendSoftness,0.0);\n' +
'  mat2 blendRot=Rot(radians(uBlendAngle));\n' +
'  float blendX=(tuv*blendRot).x;\n' +
'  float edge0=-0.3-b-s;\n' +
'  float edge1=0.2-b+s;\n' +
'  float v0=0.5-b+s;\n' +
'  float v1=-0.3-b-s;\n' +
'  vec3 layer1=mix(colDark,colOrg,S(edge0,edge1,blendX));\n' +
'  vec3 layer2=mix(colOrg,colLav,S(edge0,edge1,blendX));\n' +
'  vec3 col=mix(layer1,layer2,S(v0,v1,tuv.y));\n' +
'  vec2 grainUv=uv*max(uGrainScale,0.001);\n' +
'  if(uGrainAnimated>0.5){grainUv+=vec2(iTime*0.05);}\n' +
'  float grain=fract(sin(dot(grainUv,vec2(12.9898,78.233)))*43758.5453);\n' +
'  col+=(grain-0.5)*uGrainAmount;\n' +
'  col=(col-0.5)*uContrast+0.5;\n' +
'  float luma=dot(col,vec3(0.2126,0.7152,0.0722));\n' +
'  col=mix(vec3(luma),col,uSaturation);\n' +
'  col=pow(max(col,0.0),vec3(1.0/max(uGamma,0.001)));\n' +
'  col=clamp(col,0.0,1.0);\n' +
'  if(uLightMode>0.5){\n' +
'    float energy=max(max(col.r,col.g),col.b);\n' +
'    vec3 hue=col/max(energy,0.001);\n' +
'    float chroma=length(col-vec3(dot(col,vec3(0.333333))));\n' +
'    float coverage=clamp(0.12+chroma*1.15+energy*0.18,0.0,0.88);\n' +
'    col=mix(vec3(1.0),clamp(hue*0.58+col*0.18,0.0,1.0),coverage);\n' +
'  }\n' +
'  o=vec4(col,1.0);\n' +
'}\n' +
'void main(){ vec4 o=vec4(0.0); mainImage(o,gl_FragCoord.xy); fragColor=o; }\n';

  function compile(gl, type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(sh) || 'shader compile error');
    }
    return sh;
  }

  var DEFAULTS = {
    timeSpeed: 0.25, colorBalance: 0.0, warpStrength: 1.0, warpFrequency: 5.0,
    warpSpeed: 2.0, warpAmplitude: 50.0, blendAngle: 0.0, blendSoftness: 0.05,
    rotationAmount: 500.0, noiseScale: 2.0, grainAmount: 0.1, grainScale: 2.0,
    grainAnimated: false, contrast: 1.5, gamma: 1.0, saturation: 1.0,
    centerX: 0.0, centerY: 0.0, zoom: 0.9,
    color1: '#FF9FFC', color2: '#5227FF', color3: '#B497CF', lightMode: false
  };

  function Grainient(container, options) {
    if (!container) return null;
    var opts = {};
    for (var k in DEFAULTS) opts[k] = DEFAULTS[k];
    if (options) for (var o in options) opts[o] = options[o];

    var canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';

    var gl = canvas.getContext('webgl2', { alpha: true, antialias: false });
    if (!gl) {
      console.warn('Grainient: WebGL2 not supported.');
      return null;
    }
    container.appendChild(canvas);

    var program = gl.createProgram();
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) || 'program link error');
    }
    gl.useProgram(program);

    // Fullscreen triangle
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    var U = {};
    [
      'iResolution', 'iTime', 'uTimeSpeed', 'uColorBalance', 'uWarpStrength',
      'uWarpFrequency', 'uWarpSpeed', 'uWarpAmplitude', 'uBlendAngle',
      'uBlendSoftness', 'uRotationAmount', 'uNoiseScale', 'uGrainAmount',
      'uGrainScale', 'uGrainAnimated', 'uContrast', 'uGamma', 'uSaturation',
      'uCenterOffset', 'uZoom', 'uColor1', 'uColor2', 'uColor3', 'uLightMode'
    ].forEach(function (name) { U[name] = gl.getUniformLocation(program, name); });

    var dpr = Math.min(window.devicePixelRatio || 1, 2);

    function syncUniforms() {
      gl.uniform1f(U.uTimeSpeed, opts.timeSpeed);
      gl.uniform1f(U.uColorBalance, opts.colorBalance);
      gl.uniform1f(U.uWarpStrength, opts.warpStrength);
      gl.uniform1f(U.uWarpFrequency, opts.warpFrequency);
      gl.uniform1f(U.uWarpSpeed, opts.warpSpeed);
      gl.uniform1f(U.uWarpAmplitude, opts.warpAmplitude);
      gl.uniform1f(U.uBlendAngle, opts.blendAngle);
      gl.uniform1f(U.uBlendSoftness, opts.blendSoftness);
      gl.uniform1f(U.uRotationAmount, opts.rotationAmount);
      gl.uniform1f(U.uNoiseScale, opts.noiseScale);
      gl.uniform1f(U.uGrainAmount, opts.grainAmount);
      gl.uniform1f(U.uGrainScale, opts.grainScale);
      gl.uniform1f(U.uGrainAnimated, opts.grainAnimated ? 1.0 : 0.0);
      gl.uniform1f(U.uContrast, opts.contrast);
      gl.uniform1f(U.uGamma, opts.gamma);
      gl.uniform1f(U.uSaturation, opts.saturation);
      gl.uniform2f(U.uCenterOffset, opts.centerX, opts.centerY);
      gl.uniform1f(U.uZoom, opts.zoom);
      var c1 = hexToRgb(opts.color1), c2 = hexToRgb(opts.color2), c3 = hexToRgb(opts.color3);
      gl.uniform3f(U.uColor1, c1[0], c1[1], c1[2]);
      gl.uniform3f(U.uColor2, c2[0], c2[1], c2[2]);
      gl.uniform3f(U.uColor3, c3[0], c3[1], c3[2]);
      gl.uniform1f(U.uLightMode, opts.lightMode ? 1.0 : 0.0);
    }

    function setSize() {
      var rect = container.getBoundingClientRect();
      var w = Math.max(1, Math.floor(rect.width * dpr));
      var h = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(U.iResolution, w, h);
    }

    syncUniforms();
    setSize();
    gl.drawArrays(gl.TRIANGLES, 0, 3); // paint one static frame immediately

    var t0 = performance.now();
    var raf = 0, isVisible = true, isPageVisible = !document.hidden;

    function render(now) {
      gl.uniform1f(U.iTime, (now - t0) * 0.001);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(render);
    }
    function start() { if (isVisible && isPageVisible && raf === 0) raf = requestAnimationFrame(render); }
    function stop() { if (raf !== 0) { cancelAnimationFrame(raf); raf = 0; } }

    var ro = new ResizeObserver(function () { setSize(); });
    ro.observe(container);

    var io = new IntersectionObserver(function (entries) {
      isVisible = entries[0].isIntersecting;
      isVisible ? start() : stop();
    }, { threshold: 0 });
    io.observe(container);

    function onVis() { isPageVisible = !document.hidden; isPageVisible ? start() : stop(); }
    document.addEventListener('visibilitychange', onVis);

    start();

    return {
      update: function (next) {
        if (next) for (var n in next) opts[n] = next[n];
        syncUniforms();
      },
      destroy: function () {
        stop();
        ro.disconnect();
        io.disconnect();
        document.removeEventListener('visibilitychange', onVis);
        try { container.removeChild(canvas); } catch (e) { /* ignore */ }
      }
    };
  }

  global.Grainient = Grainient;
})(window);
