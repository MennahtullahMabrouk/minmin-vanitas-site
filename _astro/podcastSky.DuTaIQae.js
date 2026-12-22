import{G as e,P as t,V as n,ht as r,nt as i,tt as a}from"./three.module.CJrmH6Kw.js";var o={baseColor:[.185,.16,.34],darker:[.11,.085,.23],lighter:[.24,.205,.42],mistColor:[.3,.26,.5],cloudDark:[.075,.06,.16],cloudRim:[.23,.19,.4]};function s(){return Object.fromEntries(Object.entries(o).map(([e,t])=>[e,{value:new r().fromArray(t)}]))}var c=`
  uniform vec3 baseColor, darker, lighter, mistColor, cloudDark, cloudRim;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  vec2 hash2(vec2 p) { return vec2(hash(p), hash(p + 17.31)); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0; float a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(7.3, 2.1); a *= 0.5; }
    return v;
  }
  // A layer of stars: a point in some cells, each twinkling on its own. With cross > 0 the star is a four-pointed sparkle.
  float stars(vec2 uv, float scale, float density, float size, float cross, float t) {
    vec2 g = uv * scale;
    vec2 cell = floor(g);
    vec2 local = fract(g) - 0.5;
    float h = hash(cell);
    float present = step(1.0 - density, h);
    vec2 offset = (hash2(cell + 3.0) - 0.5) * 0.6;
    vec2 d = local - offset;
    float twinkle = 0.55 + 0.45 * sin(t * (0.9 + hash(cell + 7.0) * 3.0) + h * 80.0);
    float dot = smoothstep(size, 0.0, length(d));
    float spike = cross * (max(0.0, 1.0 - abs(d.x) * 7.0) * max(0.0, 1.0 - abs(d.y) * 55.0) + max(0.0, 1.0 - abs(d.y) * 7.0) * max(0.0, 1.0 - abs(d.x) * 55.0));
    return present * (dot + spike) * twinkle;
  }
  vec3 nightSky(vec2 sky, float aspect, float t) {
    vec2 uv = vec2(sky.x * aspect, sky.y);
    // The sky is a touch darker at the top and lighter low down, softly mottled.
    vec3 color = mix(baseColor, darker, smoothstep(0.5, 1.0, sky.y) * 0.55);
    color = mix(color, lighter, smoothstep(0.5, 0.0, sky.y) * 0.45);
    vec2 q = uv * 1.8;
    vec2 w = vec2(fbm(q + vec2(t * 0.012, 0.0)), fbm(q + vec2(4.0, -t * 0.01)));
    float n = fbm(q + 2.0 * w + vec2(0.0, t * 0.008));
    color = mix(color, darker, smoothstep(0.4, 0.75, n) * 0.5);
    color = mix(color, lighter, smoothstep(0.5, 0.85, w.x * n * 1.5) * 0.4);
    // A faint lighter mist drifting low in the corners.
    float mist = fbm(uv * 3.0 + vec2(t * 0.012, 0.0));
    float lowCorners = smoothstep(0.5, 0.0, sky.y) * (smoothstep(0.7, 0.0, sky.x) + smoothstep(0.3, 1.0, sky.x));
    color = mix(color, mistColor, clamp(lowCorners, 0.0, 1.0) * smoothstep(0.4, 0.75, mist) * 0.35);

    // Dark clouds: soft billows with a lighter rim, in two layers drifting slowly at different speeds.
    vec2 cloudA = uv * vec2(1.3, 2.2) + vec2(t * 0.011, 0.0);
    float shapeA = fbm(cloudA + 1.6 * vec2(fbm(cloudA * 1.3 + 3.0), fbm(cloudA * 1.3 + 8.0)));
    float bodyA = smoothstep(0.47, 0.6, shapeA);
    float rimA = smoothstep(0.43, 0.48, shapeA) - smoothstep(0.48, 0.56, shapeA);
    color = mix(color, cloudDark, bodyA * 0.9);
    color = mix(color, cloudRim, clamp(rimA, 0.0, 1.0) * 0.45);
    vec2 cloudB = uv * vec2(2.1, 3.2) + vec2(40.0 - t * 0.018, 7.0);
    float shapeB = fbm(cloudB + 1.2 * vec2(fbm(cloudB * 1.4 + 5.0), fbm(cloudB * 1.4 + 11.0)));
    color = mix(color, cloudDark * 1.25, smoothstep(0.54, 0.7, shapeB) * 0.55);

    // Stars on three layers, each drifting at its own speed.
    float s = 0.0;
    s += stars(uv + vec2(t * 0.0015, 0.0), 95.0, 0.3, 0.07, 0.0, t) * 0.8;
    s += stars(uv + vec2(t * 0.0025, t * 0.0005), 38.0, 0.13, 0.085, 0.0, t) * 1.0;
    s += stars(uv + vec2(t * 0.004, 0.0), 11.0, 0.22, 0.1, 1.0, t * 1.2) * 1.3;
    color += vec3(0.95, 0.95, 1.0) * s;

    // A shooting star every nine seconds or so.
    float cycle = fract(t / 9.0 + 0.35);
    float progress = cycle / 0.1;
    if (progress > 0.0 && progress < 1.0) {
      vec2 start = vec2(0.85 * aspect, 0.92);
      vec2 end = vec2(0.45 * aspect, 0.62);
      vec2 head = mix(start, end, progress);
      vec2 dir = normalize(end - start);
      vec2 rel = uv - head;
      float along = dot(rel, -dir);
      float across = length(rel + dir * along);
      float line = exp(-pow(across / 0.0016, 2.0)) * step(0.0, along) * exp(-along * 12.0);
      color += vec3(1.0) * line * (1.0 - progress * 0.6) * 1.4;
    }
    return color;
  }
`;function l(r=1){let o={uTime:{value:0},uAspect:{value:1},uReach:{value:r},...s()},l=new i({uniforms:o,vertexShader:`varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,fragmentShader:`precision highp float; uniform float uTime, uAspect, uReach; varying vec2 vUv; ${c} void main() { gl_FragColor = vec4(nightSky(vUv * uReach, uAspect, uTime), 1.0); }`}),u=new a;return u.add(new t(new e(2,2),l)),{scene:u,camera:new n(-1,1,1,-1,0,1),update:(e,t)=>{o.uTime.value=e,o.uAspect.value=t}}}export{l as n,s as r,c as t};