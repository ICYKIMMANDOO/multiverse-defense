// 마지막 화면 처리: 빛 번짐, 배경 흐림, 색 보정, 충격 프레임
const Post = (() => {
  const U = { dof: 0, focus: 5, inv: 0, flash: 0, flare: [0, 0, 0], fx: .5, fy: .6, sat: 1.12, dark: 0, tint: '#ffffff' }; const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let r, rt, A, B, C, D, E1, E2, q, cam, sc, ok = true, sw = 0, sh = 0, ms = 4;
  const vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const mat = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 v;' + fs, uniforms: u, depthTest: false, depthWrite: false });
  let bright, blur, comp;
  function init(R) {
    r = R; ok = r.capabilities.isWebGL2 && r.extensions.has('EXT_color_buffer_float'); cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); q.frustumCulled = false; sc = new THREE.Scene(); sc.add(q);
    bright = mat('uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,mod(float(i),2.)<.5?-1.:1.)*px;c+=min(texture2D(t,v+o).rgb,vec3(6.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(th,th+.5,l),1.);}', { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: .85 } });
    blur = mat('uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}', { t: { value: null }, d: { value: new THREE.Vector2() } });
    comp = mat(`uniform sampler2D t,b1,b2,z,bl;uniform float dof,focus,inv,flash,near,far,sat,dark,asp,tm;uniform vec3 flare,tint;uniform vec2 fp;
      float lin(float d){float n=d*2.-1.;return 2.*near*far/(far+near-n*(far-near));}
      void main(){vec3 c=texture2D(t,v).rgb;if(dof>0.){float d=lin(texture2D(z,v).r);float k=smoothstep(focus+.7,focus*2.2+5.,d)*dof;c=mix(c,texture2D(bl,v).rgb,k);}
      c+=texture2D(b1,v).rgb*.5+texture2D(b2,v).rgb*.55;vec2 p=(v-fp)*vec2(asp,1.);float l=length(p);c+=flare*(exp(-l*2.4)*.5+exp(-l*9.)*.5);c*=1.-dark;
      float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,sat);c+=vec3(-.006,.002,.02)*(1.-smoothstep(0.,.35,g));c*=tint;c=c/(1.+max(vec3(0.),c-.8)*.55);
      vec2 w=v-.5;c*=1.-dot(w,w)*.42;c=mix(c,vec3(1.),flash);c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(c,vec3(.41666))-.055,step(.0031308,c));
      if(inv>0.){float m=step(.42,dot(c,vec3(.3,.59,.11)));c=mix(c,vec3(1.-m)*mix(vec3(1.),tint,.0),inv);}
      c+=(fract(sin(dot(v*900.+tm,vec2(12.9,78.2)))*43758.5)-.5)*.012;gl_FragColor=vec4(c,1.);}`, { t: { value: null }, b1: { value: null }, b2: { value: null }, z: { value: null }, bl: { value: null }, dof: { value: 0 }, focus: { value: 5 }, inv: { value: 0 }, flash: { value: 0 }, near: { value: .1 }, far: { value: 1400 }, sat: { value: 1.1 }, dark: { value: 0 }, asp: { value: 1 }, tm: { value: 0 }, flare: { value: new V3() }, tint: { value: col('#fff') }, fp: { value: new THREE.Vector2(.5, .6) } });
  }
  function size(w, h) { if (!ok || w === sw && h === sh) return; sw = w; sh = h; for (const x of [rt, A, B, C, D, E1, E2]) if (x) { x.depthTexture && x.depthTexture.dispose(); x.dispose(); } const o = { type: THREE.HalfFloatType }, n = (k, e) => new THREE.WebGLRenderTarget(Math.max(1, w / k | 0), Math.max(1, h / k | 0), { ...o, depthBuffer: false, ...e }); rt = n(1, { samples: ms, depthBuffer: true, depthTexture: new THREE.DepthTexture(w, h) }); A = n(4); B = n(4); C = n(10); D = n(10); E1 = n(2.5); E2 = n(2.5); }
  const pass = (m, to) => { q.material = m; r.setRenderTarget(to); r.render(sc, cam); };
  const bl = (src, tmp, k) => { blur.uniforms.t.value = src.texture; blur.uniforms.d.value.set(k / src.width, 0); pass(blur, tmp); blur.uniforms.t.value = tmp.texture; blur.uniforms.d.value.set(0, k / src.height); pass(blur, src); };
  function render(s, c) {
    if (!ok) { r.setRenderTarget(null); r.render(s, c); return; } r.setRenderTarget(rt); r.render(s, c); const au = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    bright.uniforms.t.value = rt.texture; bright.uniforms.px.value.set(1.2 / sw, 1.2 / sh); bright.uniforms.th.value = .88; pass(bright, A); bl(A, B, 1); bright.uniforms.t.value = A.texture; bright.uniforms.th.value = -.6; bright.uniforms.px.value.set(1 / A.width, 1 / A.height); pass(bright, C); bl(C, D, 1.2); bl(C, D, 2);
    const u = comp.uniforms; if (U.dof > 0) { bright.uniforms.t.value = rt.texture; bright.uniforms.px.value.set(1 / sw, 1 / sh); pass(bright, E1); bl(E1, E2, 1); bl(E1, E2, 1.9); u.bl.value = E1.texture; u.z.value = rt.depthTexture; } u.t.value = rt.texture; u.b1.value = A.texture; u.b2.value = C.texture;
    u.dof.value = U.dof; u.focus.value = U.focus; u.inv.value = calm ? 0 : U.inv; u.flash.value = calm ? 0 : U.flash * .8; u.near.value = c.near; u.far.value = c.far; u.sat.value = U.sat; u.dark.value = U.dark; u.asp.value = sw / sh; u.tm.value = performance.now() % 1000 / 1000; u.flare.value.set(...U.flare); u.fp.value.set(U.fx, U.fy); u.tint.value.set(U.tint); pass(comp, null); r.shadowMap.autoUpdate = au;
  }
  return { init, size, render, U, low() { ms = 2; sw = 0; } };
})();
