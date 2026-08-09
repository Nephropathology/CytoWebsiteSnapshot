/* ORB GL (2026-07-24, Maurits: "needs to be a real 3d object and the
   rendering needs to be taken seriously").

   A tiny per-sphere WebGL ray tracer - no libraries. Each nav sphere gets a
   canvas; the fragment shader analytically intersects an orthographic ray
   with the glass ball and its three orbiting moons:

   - occlusion is REAL geometry: whichever sphere the ray hits first wins,
     so moons pass in front of and behind the ball with pixel-exact edges -
     no z-index, no keyframes, nothing to drift;
   - the glass REFLECTION is physics, not decoration: the view ray is
     reflected at the ball's surface and re-intersected with the moons, so
     the mirror image is genuinely warped by the curvature, moves with the
     moon, and disappears exactly when the moon leaves the mirror's view;
   - Fresnel weighting keeps reflections strongest at grazing angles, the
     way real glass behaves.

   Five serious variants (data-orbs o1-o5) are shading PRESETS on the same
   physics: polished glass / liquid chrome / frosted glass / ember core /
   obsidian. Reduced motion freezes time. Fallback: without WebGL the DOM
   moon engine in HeroScene keeps running. */

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAG = `
precision mediump float;
varying vec2 v_uv;
uniform float u_px;        /* one device pixel in uv units, for edge AA */
uniform float u_ballR;
uniform vec3 u_moonPos[3];
uniform float u_moonR[3];
uniform vec3 u_base;
uniform vec3 u_deep;
uniform vec3 u_moonHi;
uniform vec3 u_moonMid;
uniform vec3 u_moonDeep;
uniform float u_reflect;   /* mirror strength on the glass */
uniform float u_rough;     /* 0 = sharp mirror, 1 = frosted */
uniform float u_emiss;     /* inner ember core */
uniform float u_dark;      /* body darkening (obsidian) */
uniform float u_metal;     /* neutral silver body (chrome) - hue lives in the
                              reflections/rim only (Codex v2 E2-2: an orange
                              body under a mirror reads BRONZE in day) */
uniform float u_rimW;      /* rim light strength */
uniform float u_transp;    /* glass transmission: moons BEHIND show through */
/* PROPER GLASS (Maurits 2026-07-24 evening: "none looks like genuine glass
   that reflects properly and has the right kind of transparency. Do it
   properly."): */
uniform float u_ior;       /* index of refraction; <=1.001 keeps the legacy
                              straight-ray transmission (o1/o3 approved look) */
uniform float u_absorb;    /* Beer-Lambert tint depth along the internal path */
uniform float u_disp;      /* chromatic dispersion (per-channel ior offset) */
uniform float u_shell;     /* thin-shell bubble: 1 = hollow, lensing fades out */

const vec3 L = vec3(-0.42, 0.56, 0.72);

float sphHit(vec3 ro, vec3 rd, vec3 c, float r) {
  vec3 oc = ro - c;
  float b = dot(oc, rd);
  float h = b * b - (dot(oc, oc) - r * r);
  if (h < 0.0) return -1.0;
  return -b - sqrt(h);
}

vec3 envColor(vec3 rd) {
  /* quiet NEUTRAL studio sky (a body-tinted env dragged dark presets to
     brown): brighter above, deep below - PLUS a horizontal SOFTBOX band so
     curved reflections read as a real studio window, not a bare gradient
     (the missing structured highlight was half of "doesn't look like glass") */
  float k = rd.y * 0.5 + 0.5;
  vec3 base = mix(vec3(0.06, 0.05, 0.09), vec3(1.0), k * k * 0.85);
  /* Maurits 2026-07-26 ("slight reflection glitches"): the old tight
     smoothsteps drew a hard-edged bright band across the curvature that
     read as a rendering artifact - the softbox is a broad soft window now */
  float box = smoothstep(0.12, 0.5, rd.y) * (1.0 - smoothstep(0.52, 0.95, rd.y));
  box *= 0.55 + 0.45 * smoothstep(-1.0, 0.3, rd.x);
  return base + vec3(0.95, 0.97, 1.0) * box * 0.42;
}

vec3 moonShade(vec3 p, vec3 c, float r) {
  vec3 n = normalize(p - c);
  float dif = max(dot(n, normalize(L)), 0.0);
  float spec = pow(max(dot(normalize(normalize(L) - vec3(0.0, 0.0, -1.0)), n), 0.0), 42.0);
  vec3 body = mix(u_moonDeep, u_moonMid, 0.35 + 0.65 * dif);
  body = mix(body, u_moonHi, spec * 0.9);
  return body;
}

/* TRUE REFRACTION: bend at the front interface (Snell), cross the ball,
   refract out the back (TIR falls back to internal reflection), then see
   what the transmitted ray actually hits - moons get LENSED through the
   glass, the environment inverts near the middle, exactly like a real
   glass sphere. u_shell fades the lensing for a thin hollow bubble. */
/* the pure refraction geometry: entry bend, chord, exit bend */
void refrPath(vec3 p, vec3 n, vec3 rd, float ior, out vec3 outDir, out vec3 ep) {
  vec3 refr = refract(rd, n, 1.0 / ior);
  if (dot(refr, refr) < 0.0001) refr = rd;
  refr = normalize(refr);
  /* Maurits 2026-07-26 glitch fix #1: fade the Snell bend at the limb */
  float cosI = max(dot(-rd, n), 0.0);
  float bend = smoothstep(0.03, 0.22, cosI);
  refr = normalize(mix(rd, refr, bend));
  /* glitch fix #2: grazing entries could yield a ~0/negative chord */
  float pathLen = max(-2.0 * dot(p, refr), 0.0);
  vec3 pExit = p + refr * pathLen;
  vec3 nExit = -normalize(pExit);
  vec3 od = refract(refr, nExit, ior);
  if (dot(od, od) < 0.0001) od = reflect(refr, nExit);
  outDir = normalize(mix(rd, normalize(od), bend * (1.0 - u_shell)));
  ep = mix(pExit, p, u_shell * 0.5);
}

/* env-only transmission: what the refracted ray sees of the SKY (no moon
   tests). Used for the dispersion channels - see R6 glitch fix below. */
vec3 envThrough(vec3 p, vec3 n, vec3 rd, float ior) {
  vec3 outDir; vec3 ep;
  refrPath(p, n, rd, ior, outDir, ep);
  return envColor(outDir);
}

/* R6 live-review (Maurits: "still doing the messed up reflection"): the
   interior LENSED moon images are GONE. A clear sphere really does
   re-image its satellites, but on these milky brand materials the
   displaced copies floated across the face as contextless pale smudges,
   and at the limb the direct-moon-to-refracted-image handoff left a
   bitten edge - three rounds of "reflection glitch" reports all traced
   here. The transmitted ray now carries only environment + Beer tint +
   real page alpha; moons exist as direct bodies and mirror reflections. */

/* (moonMirror is gone with the lensed images - see the note above: the
   moving pale blobs Maurits kept reading as reflection glitches were the
   moons' mirror images drifting across the milky body) */

void main() {
  vec3 ro = vec3(v_uv, 4.0);
  vec3 rd = vec3(0.0, 0.0, -1.0);

  float tBall = sphHit(ro, rd, vec3(0.0), u_ballR);
  float tNear = 1e9;
  int hit = -1; /* 0..2 moons, 3 ball */
  for (int i = 0; i < 3; i++) {
    float t = sphHit(ro, rd, u_moonPos[i], u_moonR[i]);
    if (t > 0.0 && t < tNear) { tNear = t; hit = i; }
  }
  if (tBall > 0.0 && tBall < tNear) { tNear = tBall; hit = 3; }
  if (hit < 0) { gl_FragColor = vec4(0.0); return; }

  vec3 p = ro + rd * tNear;
  vec3 color;
  float cover = 1.0; /* < 1 where REAL transparency lets the page through */
  float edge; /* 2D silhouette distance for clean AA (ortho = circles) */

  if (hit == 3) {
    vec3 n = normalize(p);
    float ndv = max(dot(n, -rd), 0.0);
    float fres = pow(1.0 - ndv, 3.0);
    float dif = max(dot(n, normalize(L)), 0.0);

    vec3 body = mix(u_deep, u_base, 0.30 + 0.55 * dif);
    /* anti-brown law: darkening never multiplies orange toward mud - dark
       presets mix toward a neutral deep-glass tone and let the moons,
       reflections and rim carry the hue */
    body = mix(body, vec3(0.075, 0.055, 0.105), u_dark);
    body = mix(body, vec3(0.60, 0.63, 0.70) * (0.40 + 0.60 * dif), u_metal);
    /* ember core: light from inside, strongest at the disc centre */
    body += u_base * u_emiss * (0.75 * pow(ndv, 2.2));

    float mirW;
    if (u_ior > 1.001) {
      /* PROPER GLASS: physically-derived Fresnel from the ior, true
         refracted transmission with Beer-Lambert tint over the internal
         path (long chords through the middle carry more colour than the
         thin edges - the real signature of tinted glass) */
      float F0 = pow((u_ior - 1.0) / (u_ior + 1.0), 2.0);
      float F = F0 + (1.0 - F0) * pow(1.0 - ndv, 5.0);
      vec3 refr0 = refract(rd, n, 1.0 / u_ior);
      if (dot(refr0, refr0) < 0.0001) refr0 = rd;
      float pl = -2.0 * dot(p, normalize(refr0));
      /* neutral floor: on near-white bases (1 - base) vanishes and the
         absorb dial went illegible once the moon imagery left */
      vec3 absorbK = (vec3(1.0) - clamp(u_base, 0.0, 1.0)) * u_absorb + vec3(0.2 * u_absorb);
      vec3 beer = exp(-absorbK * (pl / max(u_ballR, 0.001)) * 0.9);
      /* OrbFailure.png lesson kept: dispersion fringes the ENV only, one
         sample per channel at offset IORs - never independent geometry */
      vec3 seen;
      if (u_disp > 0.001) {
        seen = vec3(
          envThrough(p, n, rd, u_ior - u_disp).r,
          envThrough(p, n, rd, u_ior).g,
          envThrough(p, n, rd, u_ior + u_disp).b);
      } else {
        seen = envThrough(p, n, rd, u_ior);
      }
      /* palette guard: no pixel may ever go green-dominant */
      seen.g = min(seen.g, max(seen.r, seen.b) + 0.06);
      seen *= beer;
      /* frost: rough turns the transmission MILKY (real frosted glass) -
         with the moon imagery gone this is what keeps ice looking like
         ice and not like polished water */
      vec3 milk = (u_base * 0.45 + vec3(0.4)) * beer;
      seen = mix(seen, milk, u_rough * 0.85);
      float T = clamp(u_transp * (1.0 - F), 0.0, 0.97);
      /* the RIGHT kind of transparency: the actual PAGE shows through the
         glass (alpha drops) - no painted-on fake environment. The softbox
         sheen rides faintly on top, Beer tint colours what remains. */
      float seeThru = T * (1.0 - u_rough * 0.6);
      body = mix(body, seen * 0.92, seeThru * 0.38);
      body = mix(body, milk, u_rough * 0.35);
      body *= mix(vec3(1.0), beer, 0.72);
      /* reflect must be legible on its own: it drives the mirror WEIGHT
         hard, not just a fresnel scale */
      mirW = clamp(F * (0.35 + 0.65 * u_reflect) + 0.08 * u_reflect, 0.0, 0.95);
      /* balance: enough page shows through to read as REAL transparency,
         enough body/tint/reflection stays to read as an OBJECT */
      cover = 1.0 - seeThru * 0.45 * (1.0 - mirW);
    } else {
      /* legacy straight-ray transmission - the APPROVED o1/o3 look */
      for (int i = 0; i < 3; i++) {
        float tb = sphHit(ro, rd, u_moonPos[i], u_moonR[i]);
        if (tb > tNear + 0.001) {
          vec3 bp = ro + rd * tb;
          vec3 seen2 = moonShade(bp, u_moonPos[i], u_moonR[i]);
          seen2 = mix(seen2, u_base, 0.35); /* tinted by the glass body */
          body = mix(body, seen2, clamp(u_transp * (1.0 - fres) * (1.0 - u_rough * 0.5), 0.0, 0.8));
        }
      }
      mirW = clamp(u_reflect * (0.28 + 0.72 * fres), 0.0, 0.92);
    }

    vec3 rdir = reflect(rd, n);
    /* the dials must stay legible without the moon imagery: reflect
       scales the mirror's BRIGHTNESS, rough mattes it toward its own
       average (frost kills gloss) */
    vec3 mirrorEnv = envColor(rdir);
    mirrorEnv = mix(mirrorEnv, vec3(dot(mirrorEnv, vec3(0.333))) * 0.85, u_rough * 0.7);
    /* v7 finding 4 (identity variables): mercury must be a near-MIRROR,
       not a grey ball - metal forces a high mirror weight */
    mirW = max(mirW, u_metal * 0.8);
    vec3 mirror = mirrorEnv * (0.25 + 0.5 * u_reflect);
    color = mix(body, mirror, mirW);

    float spec = pow(max(dot(normalize(normalize(L) - rd), n), 0.0), 60.0);
    color += vec3(1.0) * spec * (0.55 + 0.45 * u_reflect) * (1.0 - u_rough * 0.8);
    /* gloss ring: high-reflect glass carries a bright fresnel ring the
       matte presets lack (the moons no longer sell this difference) */
    color += mirrorEnv * u_reflect * fres * 0.35;
    /* thin-shell iridescence: BRAND hues only (orange <-> violet along
       the limb - never green). v7: amplitude + frequency raised so the
       shell presets read as thin-film at a glance. */
    if (u_shell > 0.01) {
      float ang = atan(n.y, n.x);
      vec3 irid = mix(vec3(1.0, 0.6, 0.35), vec3(0.62, 0.49, 1.0), 0.5 + 0.5 * sin(ang * 5.0));
      color += irid * fres * u_shell * 0.5;
    }
    /* plasma identity: a banded emissive shell pattern (non-spherical
       light), only when BOTH emissive and shell are present */
    if (u_emiss > 0.05 && u_shell > 0.3) {
      color += u_base * u_emiss * u_shell * (0.3 + 0.3 * sin(n.y * 14.0 + n.x * 5.0)) * pow(ndv, 1.4);
    }
    /* ice identity: a white frost bloom riding the limb with roughness */
    color += vec3(1.0) * fres * u_rough * 0.3;
    color += u_base * fres * u_rimW * 0.55;

    edge = u_ballR - length(v_uv);
  } else {
    vec3 c = vec3(0.0); float r = 0.0;
    for (int i = 0; i < 3; i++) { if (i == hit) { c = u_moonPos[i]; r = u_moonR[i]; } }
    color = moonShade(p, c, r);
    edge = r - length(v_uv - c.xy);
  }

  float a = clamp(edge / max(u_px, 1e-5), 0.0, 1.0) * cover;
  gl_FragColor = vec4(color * a, a); /* premultiplied */
}`;

/* THE ARMILLARY (Maurits 2026-07-24: "an elegant formula... circle the
   spheres in all directions in an elegant, coherent way"). One coherent
   system instead of three unrelated ellipses:
   - three GREAT-CIRCLE orbits on one orbit sphere (radius 1.28R),
   - orbit planes tilted a shared 62deg and yawed 120deg apart,
   - all moons share ONE angular speed (2pi/48s = 0.13 rad/s, motion-law
     safe) and are phase-locked 120deg apart,
   - the whole frame PRECESSES slowly about the vertical (2pi/300s),
   so the composition is always balanced and the motion reads as one
   instrument, not three accidents. The ray tracer renders every crossing
   (front, behind, partial) pixel-exactly. */
const ORBIT_R = 1.28;         /* x BALL_R */
const TILT = (62 * Math.PI) / 180;
const OMEGA = (2 * Math.PI) / 48;
const PRECESS = (2 * Math.PI) / 300;
const MOON_R = [0.105, 0.085, 0.07];
const RM_THETAS = [0.4, 2.5, 4.6];

function moonPos3(i, t, phase) {
  const th = OMEGA * t + (i * 2 * Math.PI) / 3 + phase;
  /* base circle in its orbit plane */
  let x = Math.cos(th), y = Math.sin(th), z = 0;
  /* tilt the plane (Rx) */
  let y2 = y * Math.cos(TILT) - z * Math.sin(TILT);
  let z2 = y * Math.sin(TILT) + z * Math.cos(TILT);
  /* yaw each ring 120deg apart (Rz) */
  const psi = (i * 2 * Math.PI) / 3;
  let x3 = x * Math.cos(psi) - y2 * Math.sin(psi);
  let y3 = x * Math.sin(psi) + y2 * Math.cos(psi);
  /* slow precession of the whole frame (Ry) */
  const pr = PRECESS * t;
  const x4 = x3 * Math.cos(pr) + z2 * Math.sin(pr);
  const z4 = -x3 * Math.sin(pr) + z2 * Math.cos(pr);
  return [x4, y3, z4];
}

/* per-sphere colour identities (panels orange / glasses violet / science silver) */
export const SPHERES = {
  nd2: { base: [1.0, 0.55, 0.24], deep: [0.55, 0.2, 0.05], moonHi: [1.0, 0.87, 0.74], moonMid: [0.95, 0.47, 0.13], moonDeep: [0.5, 0.2, 0.04] },
  nd1: { base: [0.62, 0.49, 1.0], deep: [0.27, 0.16, 0.66], moonHi: [0.91, 0.87, 1.0], moonMid: [0.61, 0.48, 1.0], moonDeep: [0.28, 0.16, 0.63] },
  nd3: { base: [0.83, 0.86, 0.91], deep: [0.42, 0.46, 0.55], moonHi: [1.0, 1.0, 1.0], moonMid: [0.8, 0.84, 0.9], moonDeep: [0.45, 0.5, 0.58] },
};

/* Maurits evening review 2026-07-24: o2/o4/o5 pruned ("only o1/o3 vaguely
   ok"); five NEW proper-glass presets on the refractive path (u_ior > 1
   switches the shader to true Snell refraction + Beer-Lambert tint +
   physically-derived Fresnel). o1/o3 keep their approved legacy path. */
export const PRESETS = {
  o1: { reflect: 0.55, rough: 0.0, emiss: 0.0, dark: 0.0, rim: 1.0, transp: 0.5 },   /* polished glass (kept) */
  o3: { reflect: 0.5, rough: 1.0, emiss: 0.05, dark: 0.0, rim: 0.8, transp: 0.34 },  /* frosted glass (kept) */
  o6: { reflect: 0.9, rough: 0.0, emiss: 0.0, dark: 0.0, rim: 0.55, transp: 0.8, ior: 1.5, absorb: 0.28 },  /* crystal ball - solid clear glass */
  o7: { reflect: 0.75, rough: 0.0, emiss: 0.0, dark: 0.0, rim: 0.7, transp: 0.88, ior: 1.45, absorb: 1.6 }, /* tinted lens glass */
  /* 2026-07-25 prune: o8 soap bubble deleted (Maurits) */
  o9: { reflect: 0.55, rough: 0.14, emiss: 0.0, dark: 0.0, rim: 0.75, transp: 0.9, ior: 1.33, absorb: 0.18 }, /* water sphere - THE favorite */
  o10: { reflect: 1.0, rough: 0.0, emiss: 0.0, dark: 0.18, rim: 0.5, transp: 0.86, ior: 1.75, absorb: 0.65, disp: 0.26 }, /* lead crystal - dense, dispersive (v7: harder dispersion) */
  /* 2026-07-25 round 2 (Maurits: 7 new; SOME with the label text physically
     INSIDE the glass - textIn raises the glass canvas over the DOM label so
     the shader's real transparency tints it; the label gets an inner glow
     for legibility, per his suggestion) */
  /* R6 live-review retune: with the moon imagery gone the text-in trio
     converged - their identities now live in reflect/rough/absorb:
     o11 = jewel (bright gloss ring + slight tint), o12 = soft water
     (faint frost milk), o14 = near-invisible display glass */
  o11: { reflect: 0.95, rough: 0.0, emiss: 0.0, dark: 0.0, rim: 0.7, transp: 0.93, ior: 1.55, absorb: 0.3, textIn: true },  /* text in crystal */
  o12: { reflect: 0.5, rough: 0.16, emiss: 0.0, dark: 0.0, rim: 0.7, transp: 0.94, ior: 1.33, absorb: 0.15, textIn: true }, /* text in water */
  o13: { reflect: 0.7, rough: 0.0, emiss: 0.0, dark: 0.0, rim: 0.7, transp: 0.9, ior: 1.45, absorb: 1.2, textIn: true },   /* text in tinted lens */
  o14: { reflect: 0.12, rough: 0.0, emiss: 0.0, dark: 0.0, rim: 0.22, transp: 0.98, ior: 1.35, absorb: 0.03, textIn: true }, /* museum vitrine */
  o15: { reflect: 0.45, rough: 0.24, emiss: 0.0, dark: 0.0, rim: 0.8, transp: 0.88, ior: 1.34, absorb: 1.15 },  /* deep water (v7: darker centre + murky-matte, vs the glossy tinted lens) */
  o16: { reflect: 0.98, rough: 0.0, emiss: 0.0, dark: 0.0, rim: 1.1, transp: 0.84, ior: 1.36, absorb: 0.3 }, /* polished water - high gloss */
  o17: { reflect: 1.0, rough: 0.0, emiss: 0.0, dark: 0.22, rim: 0.55, transp: 0.84, ior: 1.8, absorb: 0.8, disp: 0.34 }, /* heavy crystal (v7: harder dispersion) */
  /* 2026-07-26 R4 (Maurits: 5 more + more tweakables) */
  o18: { reflect: 0.85, rough: 0.0, emiss: 0.0, dark: 0.0, rim: 1.3, transp: 0.9, ior: 1.38, absorb: 0.1, disp: 0.28, shell: 0.55 }, /* iridescent shell */
  o19: { reflect: 0.5, rough: 0.12, emiss: 0.85, dark: 0.35, rim: 0.6, transp: 0.5, ior: 1.45, absorb: 1.4 }, /* molten core */
  o20: { reflect: 1.0, rough: 0.0, emiss: 0.0, dark: 0.1, rim: 0.4, transp: 0.2, metal: 1.0 }, /* mercury */
  o21: { reflect: 0.7, rough: 0.5, emiss: 0.0, dark: 0.0, rim: 1.0, transp: 0.86, ior: 1.31, absorb: 0.1 }, /* ice */
  o22: { reflect: 0.6, rough: 0.0, emiss: 0.4, dark: 0.05, rim: 1.5, transp: 0.95, ior: 1.25, absorb: 0.08, shell: 0.8 }, /* plasma shell */
  /* 2026-08-01 round: three new material identities, chosen to occupy
     parameter space no existing orb holds:
     o23 amber = warm fossil resin (deep absorb + faint inner warmth - the
         tinted-lens family but matte-warm, not glossy);
     o24 sunstone = matte warm stone with an inner ember (the only
         matte+emissive identity; first attempt "opal" measured 1-2%
         distinct from o18/o21 in the battery and was replaced);
     o25 obsidian = volcanic mirror-dark dielectric (dark body, hard gloss,
         a little transmission - denser than mercury, not metallic). */
  o23: { reflect: 0.6, rough: 0.06, emiss: 0.06, dark: 0.05, rim: 0.8, transp: 0.88, ior: 1.54, absorb: 1.8 },  /* amber inclusion */
  o24: { reflect: 0.35, rough: 0.85, emiss: 0.22, dark: 0.08, rim: 0.9, transp: 0.6, ior: 1.37, absorb: 0.5 }, /* sunstone */
  o25: { reflect: 0.95, rough: 0.0, emiss: 0.0, dark: 0.5, rim: 0.9, transp: 0.35, ior: 1.5, absorb: 0.9 },  /* obsidian */
};

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const err = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error('orbgl shader: ' + err);
  }
  return s;
}

/* mounts the GL renderer on every .hero-orb inside root. Returns a cleanup
   fn, or null if WebGL is unavailable (caller keeps the DOM fallback). */
export function mountOrbGL(root, { reduced = false, preset = 'o1' } = {}) {
  const orbs = [...root.querySelectorAll('.hero-orb')];
  if (!orbs.length) return null;

  /* live ORBS dial overrides from the variant lab (no remount needed) */
  let dialOv = {};
  try { dialOv = (JSON.parse(localStorage.getItem('cyto-varlab-v1') || '{}').dials || {}).orbs || {}; } catch (_) { /* defaults */ }
  const onLab = (e) => {
    dialOv = ((e.detail || {}).dials || {}).orbs || {};
    if (reduced) units.forEach((u) => { if (!u.lost) drawUnit(u, 0); });
  };
  window.addEventListener('cyto-varlab', onLab);

  const units = [];
  /* a mid-loop GL failure must UNDO the orbs already mounted, or their DOM
     fallbacks stay hidden under dead canvases (Sol finding #10) */
  const bail = () => {
    window.removeEventListener('cyto-varlab', onLab);
    for (const o of orbs) {
      const c = o.querySelector('.orb-glcv');
      if (c) c.remove();
      o.classList.remove('orb--gl', 'orb--textin');
    }
    return null;
  };
  for (const orb of orbs) {
    const host = orb.querySelector('.orb3d');
    const cls = ['nd1', 'nd2', 'nd3'].find((k) => orb.classList.contains(k)) || 'nd3';
    const cv = document.createElement('canvas');
    cv.className = 'orb-glcv';
    cv.setAttribute('aria-hidden', 'true');
    const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return bail();
    /* (the fwidth/OES_standard_derivatives feather went with the lensed
       moon images - the shader needs no extensions now) */
    const fragSrc = FRAG;
    host.appendChild(cv);
    orb.classList.add('orb--gl');
    /* text-in-glass presets: the canvas paints OVER the DOM label, whose
       glow compensates (CSS .orb--textin) */
    orb.classList.toggle('orb--textin', !!(PRESETS[preset] || {}).textIn);

    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, fragSrc));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return bail();
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.BLEND);

    const U = {};
    ['u_px', 'u_ballR', 'u_base', 'u_deep', 'u_moonHi', 'u_moonMid', 'u_moonDeep',
      'u_reflect', 'u_rough', 'u_emiss', 'u_dark', 'u_rimW', 'u_transp', 'u_metal',
      'u_ior', 'u_absorb', 'u_disp', 'u_shell'].forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });
    U.moonPos = gl.getUniformLocation(prog, 'u_moonPos');
    U.moonR = gl.getUniformLocation(prog, 'u_moonR');

    units.push({ orb, host, cls, cv, gl, U, W: 0, phase: orbs.indexOf(orb) * 1.7 });
  }

  const sizeAll = () => {
    for (const u of units) {
      const box = u.host.getBoundingClientRect();
      /* canvas is 1.7x the orb box: the ball at BALL_R fills the box exactly
         and the widest moon swing (1.45R + moon radius) stays inside */
      const side = Math.max(48, Math.round(Math.max(box.width, box.height) * 1.7));
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const pxSide = Math.round(side * dpr);
      if (u.cv.width !== pxSide) {
        u.cv.width = pxSide; u.cv.height = pxSide;
        u.cv.style.width = side + 'px';
        u.cv.style.height = side + 'px';
        u.gl.viewport(0, 0, pxSide, pxSide);
      }
      u.W = pxSide;
    }
  };
  sizeAll();
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sizeAll) : null;
  if (ro) units.forEach((u) => ro.observe(u.host));

  /* ball diameter == the orb box (canvas is 1.7x the box): 1/1.7 */
  const BALL_R = 0.588;

  const drawUnit = (u, t) => {
    const { gl, U } = u;
    const S = SPHERES[u.cls];
    const base = PRESETS[preset] || PRESETS.o1;
    /* Maurits 2026-07-24: the lab's ORBS dials override the preset live
       (mirror/glass/frost/refract/tint); null = the preset's own value */
    const d = dialOv;
    const P = {
      ...base,
      reflect: d.reflect != null ? d.reflect : base.reflect,
      transp: d.transp != null ? d.transp : base.transp,
      rough: d.rough != null ? d.rough : base.rough,
      ior: d.ior != null ? d.ior : base.ior,
      absorb: d.tint != null ? d.tint * 2 : base.absorb,
      /* R4 extended tweakables */
      rim: d.rim != null ? d.rim : base.rim,
      emiss: d.ember != null ? d.ember : base.emiss,
      disp: d.disp != null ? d.disp : (base.disp || 0),
    };
    gl.useProgram(gl.getParameter(gl.CURRENT_PROGRAM));
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const pos = new Float32Array(9);
    const rad = new Float32Array(3);
    const R = ORBIT_R * BALL_R;
    for (let i = 0; i < 3; i += 1) {
      const tm = reduced ? RM_THETAS[i] / OMEGA : t;
      const [mx, my, mz] = moonPos3(i, tm, u.phase);
      pos[i * 3] = mx * R;
      pos[i * 3 + 1] = -my * R;
      pos[i * 3 + 2] = mz * R;
      rad[i] = MOON_R[i] * (1.0 + 0.16 * (mz)) * (dialOv.moons != null ? dialOv.moons : 1); /* nearer = slightly larger */
    }
    gl.uniform3fv(U.moonPos, pos);
    gl.uniform1fv(U.moonR, rad);
    gl.uniform1f(U.u_px, 2 / u.W);
    gl.uniform1f(U.u_ballR, BALL_R);
    gl.uniform3fv(U.u_base, S.base);
    gl.uniform3fv(U.u_deep, S.deep);
    gl.uniform3fv(U.u_moonHi, S.moonHi);
    gl.uniform3fv(U.u_moonMid, S.moonMid);
    gl.uniform3fv(U.u_moonDeep, S.moonDeep);
    gl.uniform1f(U.u_reflect, P.reflect);
    gl.uniform1f(U.u_rough, P.rough);
    gl.uniform1f(U.u_emiss, P.emiss);
    gl.uniform1f(U.u_dark, P.dark);
    gl.uniform1f(U.u_rimW, P.rim);
    gl.uniform1f(U.u_transp, P.transp);
    gl.uniform1f(U.u_metal, P.metal || 0);
    gl.uniform1f(U.u_ior, P.ior || 1);
    gl.uniform1f(U.u_absorb, P.absorb || 0);
    gl.uniform1f(U.u_disp, P.disp || 0);
    gl.uniform1f(U.u_shell, P.shell || 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  let raf = 0;
  if (reduced) {
    units.forEach((u) => drawUnit(u, 0));
  } else {
    /* R4 orbit dial: the clock ACCUMULATES at the dialled rate so dragging
       the slider changes speed smoothly instead of jumping phase */
    let orbT = 0; let lastNow = null;
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (lastNow == null) lastNow = now;
      const dt = Math.min(0.1, (now - lastNow) / 1000); lastNow = now;
      orbT += dt * (dialOv.orbit != null ? dialOv.orbit : 1);
      units.forEach((u) => { if (!u.lost) drawUnit(u, orbT); });
    };
    raf = requestAnimationFrame(tick);
  }

  /* context-loss insurance (mobile GPU resets): pause the unit on loss so
     GL calls don't spray errors. NOTE (Sol): only webglcontextlost is
     handled - there is no restore/remount; the orb simply stops updating
     until the next navigation remounts it. */
  const lossHandlers = units.map((u) => {
    const onLost = (e) => { e.preventDefault(); u.lost = true; u.orb.classList.remove('orb--gl'); };
    u.cv.addEventListener('webglcontextlost', onLost);
    return { u, onLost };
  });

  return () => {
    cancelAnimationFrame(raf);
    if (ro) ro.disconnect();
    window.removeEventListener('cyto-varlab', onLab);
    lossHandlers.forEach(({ u, onLost }) => u.cv.removeEventListener('webglcontextlost', onLost));
    units.forEach((u) => { u.cv.remove(); u.orb.classList.remove('orb--gl', 'orb--textin'); });
  };
}
