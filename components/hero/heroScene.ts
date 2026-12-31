import {
  AddEquation,
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CustomBlending,
  DynamicDrawUsage,
  Group,
  HalfFloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
  LineSegments,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  TextureLoader,
  Vector2,
  WebGLRenderTarget,
  WebGLRenderer,
  type Texture,
} from "three";
import { GLASS, intro, type Intro } from "@/lib/visor/screen";

/*
 * Accueil interactif. La photo d'Elimane reste telle quelle (aucune déformation, aucun pixel redessiné) :
 * la scène éclaire ce qui l'entoure, et la souris commande cette lumière.
 *
 *  1. Une petite simulation d'eau (258 px de large) reçoit le passage du curseur : elle donne les
 *     ondulations et la traînée, que le champ d'énergie lit pour se déformer.
 *  2. Le champ d'énergie est calculé à demi-définition, puis agrandi : il est flou par nature.
 *  3. Panneaux de code, constellation, poussières et anneau vivent en 3D autour du portrait.
 *
 * Une unité = un pixel à l'écran, sur le plan du portrait (z = 0).
 * Les couleurs sont écrites telles quelles en sRGB : la photo garde exactement les siennes.
 */

/** Repères dans la photo (1208 × 1302), en fractions. */
const RATIO = 1208 / 1302;
const VISOR = { x: 616 / 1208, y: 405 / 1302 };

/** Ouverture, en secondes : éveil, code, immersion, puis stabilisation (storyboard en 4 temps de 2 s). */
export const STEPS = [0, 2, 4, 6] as const;
const END = 8;

export type HeroScene = {
  pointer: (x: number, y: number) => void;
  leave: () => void;
  /** Inclinaison du téléphone, de -1 à 1. */
  tilt: (x: number, y: number) => void;
  /** Lance l'animation quand l'écran d'ouverture s'efface. */
  play: () => void;
  /** Termine l'ouverture en accéléré. */
  skip: () => void;
  /** Ondulation au toucher ou au clic. */
  pulse: (x: number, y: number) => void;
  dispose: () => void;
};

type Options = {
  canvas: HTMLCanvasElement;
  /** Image de secours, déjà cadrée par la feuille de style : la scène reprend exactement sa place. */
  poster: HTMLElement;
  /** Reçoit --px et --py (de -1 à 1) pour les panneaux HTML. */
  root: HTMLElement;
  still: boolean;
  /** Visite déjà commencée : l'ouverture se joue en accéléré. */
  seen: boolean;
  /** L'écran d'ouverture est encore devant : tout est prêt, mais rien ne bouge avant play(). */
  hold: boolean;
  /** Présentation affichée dans la visière. */
  show: Intro;
  /** Horloge de la voix off : la présentation la suit tant que le son joue (null sinon). */
  clock: () => number | null;
  onStep: (step: number) => void;
  onLost: () => void;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const ease = (from: number, to: number, speed: number, dt: number) => from + (to - from) * (1 - Math.exp(-speed * dt));

const NOISE = /* glsl */ `
  float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
  float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
  float fbm(vec2 p){ float a=.5, r=0.; for(int i=0;i<4;i++){ r+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p+3.1; a*=.5; } return r; }
`;
const FULL = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }";
const FLAT = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }";

// ---------------------------------------------------------------- Panneaux de code (dessinés, sans image)

type Ink = "k" | "f" | "s" | "p" | "c";
const INK: Record<Ink, string> = { k: "#5aa2ff", f: "#dfeaff", s: "#7ff0ff", p: "#8f9dff", c: "#4a63a8" };
const SNIPPETS: [Ink, string][][][] = [
  [
    [["k", "export default "], ["k", "async function "], ["f", "Page"], ["f", "() {"]],
    [["k", "  const "], ["f", "orders = "], ["k", "await "], ["p", "db"], ["f", ".orders.live();"]],
    [["k", "  return "], ["f", "("]],
    [["p", "    <Dashboard"]],
    [["f", "      orders={orders}"]],
    [["s", '      theme="dark"']],
    [["p", "    />"]],
    [["f", "  );"]],
    [["f", "}"]],
    [],
    [["c", "// deployed to production"]],
  ],
  [
    [["k", "class "], ["f", "RideScreen "], ["k", "extends "], ["p", "Widget"], ["f", " {"]],
    [["f", "  @override"]],
    [["p", "  Widget "], ["f", "build(context) {"]],
    [["k", "    return "], ["p", "LiveMap"], ["f", "("]],
    [["f", "      driver: "], ["s", "driver"], ["f", ","]],
    [["f", "      route: "], ["s", "route"], ["f", ","]],
    [["f", "      onArrive: notify,"]],
    [["f", "    );"]],
    [["f", "  }"]],
    [["f", "}"]],
  ],
  [
    [["p", "Route"], ["f", "::"], ["k", "middleware"], ["s", "('auth')"]],
    [["f", "  ->"], ["k", "group"], ["f", "(function () {"]],
    [["p", "    Route"], ["f", "::post("], ["s", "'/tickets/scan'"], ["f", ","]],
    [["f", "      ["], ["p", "ScanController"], ["f", ", "], ["s", "'store'"], ["f", "]"]],
    [["f", "    )->"], ["k", "throttle"], ["f", "(60);"]],
    [["f", "  });"]],
    [],
    [["c", "// 84 tests, 0 failed"]],
  ],
];

function codePanel(lines: [Ink, string][][], font: string) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 384;
  const g = c.getContext("2d")!;
  g.fillStyle = "rgba(4,18,70,0.62)";
  g.fillRect(4, 4, 504, 376);
  g.strokeStyle = "rgba(70,140,255,0.85)";
  g.lineWidth = 3;
  g.strokeRect(5, 5, 502, 374);
  g.fillStyle = "rgba(70,140,255,0.5)";
  g.fillRect(5, 42, 502, 1.5);
  [24, 44, 64].forEach((x) => {
    g.beginPath();
    g.arc(x, 24, 5, 0, 7);
    g.fill();
  });
  g.font = `500 21px ${font}, monospace`;
  lines.forEach((line, i) => {
    const y = 76 + i * 28;
    g.fillStyle = "rgba(90,130,230,0.55)";
    g.fillText(String(i + 1).padStart(2, " "), 20, y);
    let x = 62;
    line.forEach(([ink, text]) => {
      g.fillStyle = INK[ink];
      g.fillText(text, x, y);
      x += g.measureText(text).width;
    });
  });
  const t = new CanvasTexture(c);
  t.minFilter = LinearMipmapLinearFilter;
  t.anisotropy = 4;
  return t;
}

/** x, y : écart au visage, en fraction de la largeur et de la hauteur ; w : largeur en pixels sur 900 de haut. */
type Panel = { x: number; y: number; z: number; w: number; ry: number; rx: number; tex: number; blur: number; rest: number };
const WIDE: Panel[] = [
  { x: -0.4, y: -0.02, z: -160, w: 300, ry: 0.5, rx: 0.02, tex: 0, blur: 0.6, rest: 0.1 },
  { x: -0.27, y: 0.27, z: -520, w: 260, ry: 0.32, rx: 0.06, tex: 1, blur: 2, rest: 0.5 },
  { x: -0.36, y: -0.4, z: -300, w: 300, ry: 0.42, rx: -0.12, tex: 2, blur: 1.6, rest: 0.55 },
  { x: -0.16, y: -0.12, z: -760, w: 230, ry: 0.2, rx: 0, tex: 2, blur: 2.6, rest: 0.4 },
  { x: 0.25, y: 0.29, z: -560, w: 270, ry: -0.3, rx: 0.06, tex: 2, blur: 2.2, rest: 0.5 },
  { x: 0.41, y: 0.08, z: -180, w: 300, ry: -0.5, rx: 0.02, tex: 1, blur: 0.7, rest: 0.1 },
  { x: 0.36, y: -0.38, z: -280, w: 330, ry: -0.44, rx: -0.12, tex: 0, blur: 1.5, rest: 0.18 },
];
const TALL: Panel[] = [
  { x: -0.4, y: 0.09, z: -260, w: 230, ry: 0.55, rx: 0.02, tex: 0, blur: 1.4, rest: 0.7 },
  { x: 0.42, y: 0.12, z: -260, w: 230, ry: -0.55, rx: 0.02, tex: 1, blur: 1.4, rest: 0.7 },
  { x: -0.42, y: -0.2, z: -420, w: 230, ry: 0.4, rx: -0.1, tex: 2, blur: 2, rest: 0.45 },
  { x: 0.44, y: -0.18, z: -420, w: 230, ry: -0.4, rx: -0.1, tex: 0, blur: 2, rest: 0.45 },
];

// ---------------------------------------------------------------- Scène

export async function createHeroScene({ canvas, poster, root, still, seen, hold, show: talk, clock, onStep, onLost }: Options): Promise<HeroScene> {
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
  renderer.autoClear = false;
  renderer.setClearColor(0x050608, 1);
  const lost = (e: Event) => {
    e.preventDefault();
    onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);

  const loader = new TextureLoader();
  let photo: Texture;
  let mask: Texture;
  const mono = getComputedStyle(document.documentElement).getPropertyValue("--font-jb").trim() || "monospace";
  const grotesk = getComputedStyle(document.documentElement).getPropertyValue("--font-grotesk").trim() || "sans-serif";
  try {
    [photo, mask] = await Promise.all([loader.loadAsync("/hero/portrait.webp"), loader.loadAsync("/hero/mask.webp")]);
    await Promise.allSettled([document.fonts?.load(`500 21px ${mono}`), document.fonts?.load(`700 90px ${grotesk}`)]);
  } catch (e) {
    canvas.removeEventListener("webglcontextlost", lost);
    renderer.dispose();
    throw e;
  }
  photo.premultiplyAlpha = true;
  photo.minFilter = LinearMipmapLinearFilter;
  photo.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  photo.needsUpdate = true;

  const touch = window.matchMedia("(hover: none)").matches;
  const light = touch || (navigator.hardwareConcurrency ?? 8) <= 4;

  const U = {
    uT: { value: 0 },
    uRes: { value: new Vector2(1, 1) },
    uHead: { value: new Vector2() }, // centre de la visière, pixels depuis le bas à gauche
    uUnit: { value: 1 }, // hauteur du portrait en pixels
    uMouse: { value: new Vector2() },
    uWake: { value: 0 }, // 0 : la souris est ailleurs, 1 : elle commande
    uRise: { value: 0 }, // lumière de l'éveil
    uFlare: { value: 0 },
    uField: { value: 0 },
    uDust: { value: 0 },
    uSim: { value: null as Texture | null },
  };

  // --- 1. Eau : R hauteur, G hauteur précédente, B traînée, A traînée lente
  const quad = new PlaneGeometry(2, 2);
  const flatCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const target = (w: number, h: number) =>
    new WebGLRenderTarget(w, h, { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false, stencilBuffer: false });
  let simA = target(8, 8);
  let simB = target(8, 8);
  let fieldRT = target(8, 8);
  const simU = {
    uPrev: { value: null as Texture | null },
    uPx: { value: new Vector2() },
    uAspect: { value: 1 },
    uA: { value: new Vector2() },
    uB: { value: new Vector2() },
    uForce: { value: 0 },
    uT: U.uT,
  };
  const simM = new ShaderMaterial({
    uniforms: simU,
    depthTest: false,
    depthWrite: false,
    vertexShader: FULL,
    fragmentShader: /* glsl */ `
      uniform sampler2D uPrev; uniform vec2 uPx, uA, uB; uniform float uAspect, uForce, uT; varying vec2 vUv;
      ${NOISE}
      float seg(vec2 p, vec2 a, vec2 b){ vec2 pa=p-a, ba=b-a; return length(pa - ba*clamp(dot(pa,ba)/max(dot(ba,ba),1e-6),0.,1.)); }
      void main(){
        vec4 c = texture2D(uPrev, vUv);
        float n = texture2D(uPrev, vUv+vec2(0.,uPx.y)).r, s = texture2D(uPrev, vUv-vec2(0.,uPx.y)).r;
        float e = texture2D(uPrev, vUv+vec2(uPx.x,0.)).r, w = texture2D(uPrev, vUv-vec2(uPx.x,0.)).r;
        float h = ((n+s+e+w)*.5 - c.g)*.978;
        // La traînée dérive comme de la fumée.
        vec2 q = vUv*vec2(uAspect,1.)*3.;
        vec2 flow = vec2(vn(q+uT*.21), vn(q+17.+uT*.18)) - .5;
        vec4 t = texture2D(uPrev, vUv - flow*.0042);
        vec2 k = vec2(uAspect, 1.);
        float d = seg(vUv*k, uA*k, uB*k);
        h += exp(-d*d*2600.)*uForce*.16;
        float trail = t.b*.955 + exp(-d*d*1500.)*uForce*.2;
        float slow = t.a*.985 + exp(-d*d*380.)*uForce*.06;
        gl_FragColor = vec4(clamp(h,-1.,1.), c.r, min(trail,1.3), min(slow,1.));
      }`,
  });
  const pass = new Mesh(quad, simM);
  pass.frustumCulled = false;
  const passScene = new Scene();
  passScene.add(pass);

  // --- 2. Champ d'énergie
  const fieldM = new ShaderMaterial({
    uniforms: U,
    depthTest: false,
    depthWrite: false,
    vertexShader: FULL,
    fragmentShader: /* glsl */ `
      uniform sampler2D uSim; uniform vec2 uRes, uHead, uMouse; uniform float uT, uUnit, uWake, uRise, uFlare, uField; varying vec2 vUv;
      ${NOISE}
      void main(){
        vec2 px = vUv*uRes;
        vec2 e = vec2(1./256., uRes.x/uRes.y/256.);
        vec4 sim = texture2D(uSim, vUv);
        vec2 grad = vec2(texture2D(uSim, vUv+vec2(e.x,0.)).r - texture2D(uSim, vUv-vec2(e.x,0.)).r,
                         texture2D(uSim, vUv+vec2(0.,e.y)).r - texture2D(uSim, vUv-vec2(0.,e.y)).r);
        vec2 q = (px - uHead)/uUnit;                       // repère du portrait
        vec2 m = (uMouse - uHead)/uUnit;
        vec2 toM = q - m;
        float near = exp(-dot(toM,toM)*5.);
        // Le curseur pousse les vagues de lumière, les ondulations les plissent.
        vec2 p = q + grad*.55 - toM*near*.28*uWake + m*.05*uWake;

        vec3 navy = vec3(.008,.024,.09), blue = vec3(0.,.2,1.), cyan = vec3(0.,.9,1.);
        vec3 c = navy*(.22 + .5*exp(-dot(q,q)*1.2));

        // Lumière volumétrique derrière la tête : celle de la photo, étendue à tout l'écran.
        vec2 b = (p + vec2(0.,.09))*vec2(1.12,.92);
        float r2 = dot(b,b);
        float breath = 1. + .05*sin(uT*.7);
        float halo = exp(-r2*11.)*1.02 + exp(-r2*3.4)*.15;
        c += blue*halo*uRise*breath*(.92 + .22*uWake);

        // Vagues d'énergie : filaments d'un bruit replié sur lui-même.
        float t = uT*.06;
        vec2 w = vec2(fbm(p*2.1 + vec2(t, -t*.7)), fbm(p*2.1 + vec2(5.2 - t*.6, 1.3 + t)));
        float n = fbm(p*2.6 + w*2.4 + m*.35*uWake);
        float thread = pow(1. - abs(n*2. - 1.), 13.);
        float reach = exp(-dot(p,p)*1.5) + near*.55*uWake;
        float amp = uField*(.42 + .58*uWake);
        c += mix(blue, cyan, smoothstep(.55,.95,n+w.x*.35))*thread*reach*amp*1.05;
        c += blue*smoothstep(.45,.9,w.y)*reach*amp*.1;

        // Rayons larges, à peine visibles.
        float a = atan(b.x, b.y + .02);
        c += blue*pow(vn(vec2(a*4. + m.x*.6*uWake, uT*.05)), 3.)*exp(-r2*1.6)*uField*.3;

        // Éveil : trait de lumière horizontal qui s'ouvre à hauteur des épaules.
        vec2 f = q + vec2(0.,.255);
        c += (blue*exp(-abs(f.y)*30.)*.8 + vec3(.25,.55,1.)*exp(-abs(f.y)*190.)*.85)*exp(-f.x*f.x*mix(9.,1.1,uFlare))*uFlare*(1. - .75*uField);

        // Curseur : halo, traînée irisée, crêtes des ondulations.
        float dm = length(px - uMouse);
        c += (blue*exp(-dm*dm/46000.)*.5 + vec3(.1,.5,1.)*exp(-dm*dm/5200.)*.3)*uWake;
        float tr = sim.b, tr2 = texture2D(uSim, vUv + grad*.03 + vec2(e.x*2.5, 0.)).b;
        c += blue*sim.a*.7 + mix(blue, cyan, .6)*tr*.6 + vec3(.32,.16,1.)*max(0., tr2 - tr)*1.4 + vec3(.65,.9,1.)*pow(tr, 3.)*.3;
        float crest = max(0., dot(grad, normalize(vec2(-.6,.8))));
        c += vec3(.2,.6,1.)*crest*crest*9. + blue*crest*.9;

        float v = length((vUv - .5)*vec2(1.05, .95));
        c *= 1. - smoothstep(.42,.86,v)*.55;
        gl_FragColor = vec4(c, 1.);
      }`,
  });
  // Agrandissement : un grain très fin évite les bandes dans les dégradés.
  const backM = new ShaderMaterial({
    uniforms: { map: { value: null as Texture | null }, uT: U.uT },
    depthTest: false,
    depthWrite: false,
    vertexShader: FULL,
    fragmentShader: /* glsl */ `
      uniform sampler2D map; uniform float uT; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      void main(){
        vec3 c = texture2D(map, vUv).rgb;
        c = 1. - exp(-c*1.25);                              // les hautes lumières s'adoucissent au lieu de brûler
        c += (h(gl_FragCoord.xy + fract(uT)*61.) - .5)*.014;
        gl_FragColor = vec4(c, 1.);
      }`,
  });

  // --- 3. Monde 3D
  const world = new Scene();
  const cam = new PerspectiveCamera(30, 1, 10, 8000);

  // Message de la visière, dessiné sur un canevas puis plaqué derrière la vitre
  const show = intro(talk);
  const screenCv = document.createElement("canvas");
  screenCv.width = light ? 760 : 1180;
  screenCv.height = Math.round((screenCv.width * GLASS.h) / GLASS.w);
  const screenG = screenCv.getContext("2d")!;
  const screenT = new CanvasTexture(screenCv);
  screenT.generateMipmaps = false;
  screenT.minFilter = LinearFilter;
  let said = 0;
  let odd = false;
  const speak = (time: number) => {
    const k = screenCv.width / GLASS.w;
    screenG.setTransform(k, 0, 0, k, 0, 0);
    P.uMsg.value = show.draw(screenG, time % show.loop, { display: grotesk, mono }) ?? 1;
    screenG.globalAlpha = 1;
    screenG.shadowBlur = 0;
    screenT.needsUpdate = true;
  };

  // Portrait : la photo, son éclairage de contour et sa visière.
  const P = {
    map: { value: photo },
    mask: { value: mask },
    uT: U.uT,
    uRise: U.uRise,
    uWake: U.uWake,
    screen: { value: screenT as Texture },
    uMsg: { value: 0 }, // part du message qui recouvre le code
    uCode: { value: 0 },
    uSign: { value: 0 },
    uCalm: { value: 0 },
    uNear: { value: 0 }, // proximité du curseur avec la visière
    uAt: { value: new Vector2(0.5, 0.5) }, // curseur dans le repère de la photo
  };
  const portraitM = new ShaderMaterial({
    uniforms: P,
    transparent: true,
    blending: CustomBlending,
    blendEquation: AddEquation,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
    vertexShader: FLAT,
    fragmentShader: /* glsl */ `
      uniform sampler2D map, mask, screen; uniform float uMsg; uniform vec2 uAt; uniform float uT, uRise, uWake, uCode, uSign, uCalm, uNear; varying vec2 vUv;
      ${NOISE}
      void main(){
        vec4 s = texture2D(map, vUv);
        // Le hoodie se fond dans l'ombre sur les côtés et en bas : jamais de coupe nette.
        float edge = smoothstep(0.,.07,vUv.x)*smoothstep(1.,.93,vUv.x);
        float a = s.a*mix(1., edge, smoothstep(.36,.3,vUv.y));
        if (a < .004) discard;
        vec3 c = s.rgb/max(s.a,.001);
        vec2 asp = vec2(${RATIO.toFixed(4)}, 1.);
        float dm = length((vUv - uAt)*asp);

        // Seuls les pixels déjà bleus (contours éclairés, hoodie) prennent la lumière : la peau ne change pas.
        float rim = smoothstep(.04,.4, c.b - max(c.r, c.g*.95));
        float lum = mix(.2, 1., uRise);
        vec3 body = c*mix(lum, 1., rim*.65*smoothstep(.0,.35,uRise));
        body += c*rim*(.22*uWake + .9*exp(-dm*dm*9.)*uWake);

        // Visière
        vec2 g = texture2D(mask, vUv).rg;
        if (g.r > .003) {
          float inner = g.g;
          vec3 code = c;
          vec2 px = vec2(vUv.x, 1. - vUv.y)*vec2(1208.,1302.);
          vec3 dark = vec3(.006,.012,.045) + code*.05;
          // Lignes tapées l'une après l'autre, avec les vrais caractères de la photo.
          float row = floor((px.y - 353.)/25.8);
          float inText = step(508., px.x)*step(px.x, 768.)*step(0., row)*step(row, 4.);
          float typed = clamp(uCode - row, 0., 1.)*inText;
          float on = mix(smoothstep(0.,.8,uCode), step(px.x, 510. + typed*262.), inText);
          float caret = inText*step(abs(px.x - (512. + typed*262.)), 1.6)*step(.001,typed)*step(typed,.999)*step(abs(px.y - (353. + row*25.8 + 12.)), 9.);
          float sign = smoothstep(738.,746.,px.x)*smoothstep(392.,400.,px.y)*smoothstep(478.,470.,px.y);
          on = mix(on, uSign, sign);
          // Scintillement discret, ligne par ligne, plus vif près du curseur.
          float flick = 1. + (vn(vec2(uT*7., row*3.7)) - .5)*(.16 + .3*uNear)*inText;
          float level = mix(mix(1., .62, uCalm), 1.3, uNear)*flick;
          float signLevel = mix(1.05, 1.35, uNear)*(1. + .06*sin(uT*2.1));
          vec3 lit = mix(dark, code*mix(level, signLevel, sign), on) + vec3(.4,.8,1.)*caret;
          if (uMsg > .001) lit = mix(lit, texture2D(screen, vec2((px.x - 380.)/473., 1. - (px.y - 298.)/224.)).rgb*(1.02 + .25*uNear), uMsg);
          // Reflet et balayage qui suivent le pointeur.
          float sweep = exp(-pow((vUv.x - uAt.x + (vUv.y - uAt.y)*.35)*9., 2.));
          lit += vec3(.02,.16,.5)*sweep*(.25 + .5*uNear)*uWake;
          lit += vec3(0.,.35,.6)*pow(.5 + .5*sin(px.y*1.9 - uT*3.), 6.)*.035*(uNear + .3)*smoothstep(0.,1.,uCode);
          c = mix(c*mix(.75, 1. + .1*uNear, smoothstep(0.,.5,uRise)), lit, inner);
          body = mix(body, c, g.r);
          float led = smoothstep(.35,.8,s.b)*(1. - g.g)*g.r;
          body += vec3(.05,.4,1.)*led*(.25*uNear + .1*sin(uT*1.7)*uRise);
        }
        gl_FragColor = vec4(body*a, a);
      }`,
  });
  const unit = new PlaneGeometry(1, 1);
  const portrait = new Group();
  const face = new Mesh(unit, portraitM);
  face.renderOrder = 5;
  portrait.add(face);
  world.add(portrait);

  // Panneaux de code
  const texes = SNIPPETS.map((s) => codePanel(s, mono));
  const panels = new Group();
  world.add(panels);
  type Card = { mesh: Mesh<PlaneGeometry, ShaderMaterial>; def: Panel; seed: number; lit: number };
  let cards: Card[] = [];
  const panelU = { uShow: { value: 0 }, uRest: { value: 0 } };
  const makePanels = (defs: Panel[]) => {
    cards.forEach((k) => {
      panels.remove(k.mesh);
      k.mesh.material.dispose();
    });
    cards = defs.map((def, i) => {
      const mat = new ShaderMaterial({
        uniforms: { map: { value: texes[def.tex] }, uT: U.uT, uBlur: { value: def.blur }, uA: { value: 0 }, uLit: { value: 0 }, uScan: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        vertexShader: FLAT,
        fragmentShader: /* glsl */ `
          uniform sampler2D map; uniform float uT, uBlur, uA, uLit, uScan; varying vec2 vUv;
          void main(){
            vec4 t = texture2D(map, vUv, uBlur*(1. - uLit*.7));
            float open = step(1. - vUv.y, uScan);
            float line = exp(-abs(1. - vUv.y - uScan)*90.)*step(uScan, .995);
            float scan = .88 + .12*sin(vUv.y*220. - uT*4.);
            vec3 c = t.rgb*t.a*scan*(1. + uLit*.9)*open + vec3(.1,.5,1.)*line*.8;
            gl_FragColor = vec4(c, uA);
          }`,
      });
      const mesh = new Mesh(unit, mat);
      mesh.renderOrder = 1;
      panels.add(mesh);
      return { mesh, def, seed: i * 1.7 + 0.4, lit: 0 };
    });
  };

  // Poussières : beaucoup, calculées par la carte graphique
  const dustCount = still ? 260 : light ? 420 : 1100;
  const dustG = new BufferGeometry();
  const dustP = new Float32Array(dustCount * 3);
  const dustR = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    // z : de loin derrière lui jusqu'à quelques flocons flous devant l'objectif, tenus sur les bords.
    const front = i % 60 === 0;
    const x = Math.random() - 0.5;
    dustP.set([front ? Math.sign(x) * (0.32 + Math.abs(x) * 0.36) : x * 1.25, (Math.random() - 0.5) * 1.2, front ? 260 + Math.random() * 260 : -40 - Math.random() * 1100], i * 3);
    dustR.set([Math.random(), Math.random(), Math.random()], i * 3);
  }
  dustG.setAttribute("position", new BufferAttribute(dustP, 3));
  dustG.setAttribute("rnd", new BufferAttribute(dustR, 3));
  const dustU = { uT: U.uT, uDust: U.uDust, uWake: U.uWake, uView: { value: new Vector2() }, uCam: { value: 1 }, uPr: { value: 1 }, uM: { value: new Vector2() } };
  const dustM = new ShaderMaterial({
    uniforms: dustU,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec3 rnd; uniform float uT, uWake, uCam, uPr; uniform vec2 uView, uM; varying float vA; varying float vS;
      void main(){
        float k = (uCam - position.z)/uCam;                  // étalement : le nuage couvre l'écran à toute profondeur
        vec3 p = vec3(position.xy*uView*k, position.z);
        p.x += sin(uT*(.1+rnd.x*.16) + rnd.y*40.)*34.; 
        p.y += cos(uT*(.12+rnd.z*.14) + rnd.x*40.)*30. + (fract(uT*.006*(1.+rnd.y)+rnd.z)-.5)*60.;
        // Loin du curseur : rien. À portée : légère attraction. Tout près : répulsion.
        vec2 d = p.xy/k - uM; float l = length(d) + .001;
        float push = exp(-l*l/9000.)*46. - exp(-pow((l-210.)/110.,2.))*16.;
        p.xy += d/l*push*k*uWake;
        vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
        float big = step(0., position.z);
        vS = big;
        gl_PointSize = uPr*mix((1.7 + rnd.x*rnd.x*4.2), 26. + rnd.x*46., big)*(uCam/-mv.z);
        vA = mix((.4 + .8*rnd.y)*(.65 + .35*sin(uT*(.8+rnd.z*1.6) + rnd.x*30.)), .07, big)*(1. + 1.3*exp(-l*l/26000.)*uWake);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uDust; varying float vA; varying float vS;
      void main(){ float d = length(gl_PointCoord-.5); float a = mix(smoothstep(.5,.06,d), smoothstep(.5,.0,d), vS)*vA*uDust; if (a<.004) discard; gl_FragColor = vec4(mix(vec3(.1,.38,1.), vec3(.55,.85,1.), vA*.5), a); }`,
  });
  const dust = new Points(dustG, dustM);
  dust.frustumCulled = false;
  dust.renderOrder = 4;
  world.add(dust);

  // Constellation : peu de points, animés ici, reliés par des traits fins
  const N = still ? 60 : light ? 50 : 130;
  const nodes = Array.from({ length: N }, () => ({ x: 0, y: 0, z: -60 - Math.random() * 380, vx: 0, vy: 0, hx: 0, hy: 0, s: Math.random() * 100 }));
  const nodeP = new Float32Array(N * 3);
  const nodeA = new Float32Array(N);
  const nodeG = new BufferGeometry();
  nodeG.setAttribute("position", new BufferAttribute(nodeP, 3).setUsage(DynamicDrawUsage));
  nodeG.setAttribute("lum", new BufferAttribute(nodeA, 1).setUsage(DynamicDrawUsage));
  const MAXL = N * 5;
  const lineP = new Float32Array(MAXL * 6);
  const lineA = new Float32Array(MAXL * 2);
  const lineG = new BufferGeometry();
  lineG.setAttribute("position", new BufferAttribute(lineP, 3).setUsage(DynamicDrawUsage));
  lineG.setAttribute("lum", new BufferAttribute(lineA, 1).setUsage(DynamicDrawUsage));
  const glow = (point: boolean) =>
    new ShaderMaterial({
      uniforms: { uDust: U.uDust, uPr: dustU.uPr, uCam: dustU.uCam },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: /* glsl */ `attribute float lum; uniform float uPr, uCam; varying float vL; void main(){ vL = lum; vec4 mv = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv; ${point ? "gl_PointSize = uPr*(4. + lum*4.)*uCam/-mv.z;" : ""} }`,
      fragmentShader: /* glsl */ `uniform float uDust; varying float vL; void main(){ float a = vL*uDust; ${point ? "a *= smoothstep(.5,.1,length(gl_PointCoord-.5));" : "a *= .75;"} gl_FragColor = vec4(mix(vec3(.12,.42,1.), vec3(.35,.92,1.), vL), a); }`,
    });
  const nodeM = glow(true);
  const lineM = glow(false);
  const nodePts = new Points(nodeG, nodeM);
  const nodeLines = new LineSegments(lineG, lineM);
  [nodePts, nodeLines].forEach((o) => {
    o.frustumCulled = false;
    o.renderOrder = 2;
    world.add(o);
  });

  // Anneau de lumière : la moitié arrière passe derrière lui, l'avant glisse devant le hoodie
  const ringU = { uT: U.uT, uRing: { value: 0 }, uTurn: { value: 0 } };
  const ringShape = (front: boolean) => {
    const seg = 120;
    const pos = new Float32Array((seg + 1) * 2 * 3);
    const uv = new Float32Array((seg + 1) * 2 * 2);
    const idx: number[] = [];
    for (let i = 0; i <= seg; i++) {
      const f = (front ? 0 : 0.5) + (i / seg) * 0.5; // 0 → .5 : avant
      const a = f * Math.PI * 2;
      for (let j = 0; j < 2; j++) {
        const r = 1 + (j - 0.5) * 0.16;
        pos.set([Math.cos(a) * r, 0, Math.sin(a) * r], (i * 2 + j) * 3);
        uv.set([f, j], (i * 2 + j) * 2);
      }
      if (i < seg) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(pos, 3));
    g.setAttribute("uv", new BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  };
  const ringM = new ShaderMaterial({
    uniforms: ringU,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    side: 2,
    blending: AdditiveBlending,
    vertexShader: FLAT,
    fragmentShader: /* glsl */ `
      uniform float uT, uRing, uTurn; varying vec2 vUv;
      void main(){
        float y = abs(vUv.y - .5)*2.;
        float head = fract(vUv.x - uTurn);                   // comète : tête vive, longue traîne
        float tail = pow(head, 2.6)*1.15*smoothstep(1.,.97,head) + .16;
        float core = exp(-y*y*120.), halo = exp(-y*y*7.)*(1.-y);
        gl_FragColor = vec4((vec3(.62,.93,1.)*core*tail + vec3(0.,.34,1.)*halo*tail*.85)*uRing, 1.);
      }`,
  });
  const ringBackG = ringShape(false);
  const ringFrontG = ringShape(true);
  const ring = new Group();
  const ringBack = new Mesh(ringBackG, ringM);
  const ringFront = new Mesh(ringFrontG, ringM);
  ringBack.renderOrder = 3;
  ringFront.renderOrder = 7;
  ring.add(ringBack, ringFront);
  world.add(ring);

  // ---------------------------------------------------------------- Cadrage
  let vw = 1;
  let vh = 1;
  let dist = 1;
  let ratio = Math.min(light ? 1.75 : 2, window.devicePixelRatio || 1);
  let wide = true;
  let sized = "";
  const box = { cx: 0, cy: 0, w: 1, h: 1 };

  const scatter = () => {
    nodes.forEach((n, i) => {
      // Autour de lui, plus dense sur les côtés que derrière la tête.
      const side = i % 2 ? 1 : -1;
      n.hx = wide ? side * (0.1 + Math.pow(Math.random(), 0.8) * 0.46) * vw : (Math.random() - 0.5) * 1.1 * vw;
      n.hy = (Math.random() - 0.42) * vh * 0.98;
      const k = (dist - n.z) / dist;
      n.x = n.hx *= k;
      n.y = n.hy *= k;
      n.vx = n.vy = 0;
    });
  };
  const measure = () => {
    vw = canvas.clientWidth || window.innerWidth;
    vh = canvas.clientHeight || window.innerHeight;
    renderer.setPixelRatio(ratio);
    renderer.setSize(vw, vh, false);
    cam.aspect = vw / vh;
    dist = vh / 2 / Math.tan((cam.fov * Math.PI) / 360);
    cam.updateProjectionMatrix();
    box.w = poster.offsetWidth;
    box.h = poster.offsetHeight;
    box.cx = poster.offsetLeft + box.w / 2 - vw / 2;
    box.cy = vh / 2 - poster.offsetTop - box.h / 2;
    face.scale.set(box.w, box.h, 1);
    face.position.set(box.cx, box.cy, 0);
    U.uRes.value.set(vw, vh);
    U.uUnit.value = box.h;
    U.uHead.value.set(vw / 2 + box.cx + (VISOR.x - 0.5) * box.w, vh / 2 + box.cy + (0.5 - VISOR.y) * box.h);
    dustU.uView.value.set(vw, vh);
    dustU.uCam.value = dist;
    dustU.uPr.value = ratio;
    const hx = U.uHead.value.x - vw / 2;
    ring.position.set(hx, box.cy + (0.5 - 0.545) * box.h, 0);
    const rr = Math.min(vw * (wide ? 0.42 : 0.6), box.w * 0.64);
    ring.scale.set(rr, rr, rr * 0.35);

    const next = `${vw}x${vh}`;
    if (next === sized) return;
    // Le clavier ou la barre d'adresse d'un téléphone changent un peu la hauteur : on ne rebat pas les cartes.
    const [ow, oh] = sized.split("x").map(Number);
    const big = !sized || ow !== vw || Math.abs(oh - vh) > 140;
    sized = next;
    const fw = Math.round(vw * (light ? 0.4 : 0.5));
    fieldRT.setSize(fw, Math.max(2, Math.round((fw * vh) / vw)));
    if (!big) return;
    wide = vw / vh > 1.05;
    const sw = light ? 160 : 256;
    const sh = Math.max(32, Math.round((sw * vh) / vw));
    simA.setSize(sw, sh);
    simB.setSize(sw, sh);
    simU.uPx.value.set(1 / sw, 1 / sh);
    simU.uAspect.value = vw / vh;
    makePanels(wide ? WIDE : TALL);
    const k = clamp(vh / 900, 0.55, 1.3) * (wide ? 1 : 0.86);
    cards.forEach((c) => {
      const deep = (dist - c.def.z) / dist;
      c.mesh.scale.set(c.def.w * k * deep, c.def.w * k * 0.75 * deep, 1);
    });
    scatter();
  };

  // ---------------------------------------------------------------- Pointeur
  const aim = { x: 0, y: 0, on: false, seen: false }; // pixels depuis le bas à gauche
  const at = { x: 0, y: 0 };
  const prev = { x: 0, y: 0 };
  const lean = { x: 0, y: 0 };
  const gyro = { x: 0, y: 0, on: false };
  let ripple = 0;

  // ---------------------------------------------------------------- Boucle
  let raf = 0;
  let last = 0;
  let t = 0;
  let held = hold;
  let rate = seen ? 3.4 : hold ? 1.5 : 1;
  let step = 0;
  let shown = true;
  let slow = 0;
  let acc = 0;
  let turn = 0.2;

  const simulate = () => {
    simU.uPrev.value = simA.texture;
    pass.material = simM;
    renderer.setRenderTarget(simB);
    renderer.render(passScene, flatCam);
    [simA, simB] = [simB, simA];
    simU.uA.value.copy(simU.uB.value);
  };

  const moveNodes = (dt: number, wake: number) => {
    const now = U.uT.value;
    const mx = at.x - vw / 2;
    const my = at.y - vh / 2;
    const near = Math.min(150, vw * 0.12);
    const f = Math.min(1.6, dt * 60);
    for (let i = 0; i < N; i++) {
      const n = nodes[i];
      const k = (dist - n.z) / dist;
      const dx = n.x / k - mx;
      const dy = n.y / k - my;
      const l = Math.hypot(dx, dy) + 0.01;
      // Répulsion à courte portée, attraction douce autour.
      const force = l < near ? (1 - l / near) * 0.85 : l < near * 2.6 ? -0.1 * (1 - (l - near) / (near * 1.6)) : 0;
      n.vx += ((dx / l) * force * wake + (n.hx - n.x) * 0.0014 + Math.sin(now * 0.4 + n.s) * 0.018) * f;
      n.vy += ((dy / l) * force * wake + (n.hy - n.y) * 0.0014 + Math.cos(now * 0.33 + n.s * 1.7) * 0.018) * f;
      const drag = Math.pow(0.94, f);
      n.vx *= drag;
      n.vy *= drag;
      n.x += n.vx * f;
      n.y += n.vy * f;
      nodeP[i * 3] = n.x;
      nodeP[i * 3 + 1] = n.y;
      nodeP[i * 3 + 2] = n.z;
      nodeA[i] = 0.5 + 0.18 * Math.sin(now * 0.9 + n.s) + wake * 0.7 * Math.exp((-l * l) / 60000);
    }
    let c = 0;
    const reach = wide ? 150 : 96;
    for (let i = 0; i < N && c < MAXL; i++)
      for (let j = i + 1; j < N && c < MAXL; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d = Math.sqrt(dx * dx + dy * dy + (a.z - b.z) * (a.z - b.z) * 0.2);
        if (d > reach) continue;
        const q = (1 - d / reach) * 0.9;
        lineP.set([a.x, a.y, a.z, b.x, b.y, b.z], c * 6);
        lineA[c * 2] = nodeA[i] * q;
        lineA[c * 2 + 1] = nodeA[j] * q;
        c++;
      }
    lineG.setDrawRange(0, c * 2);
    [nodeG.attributes.position, nodeG.attributes.lum, lineG.attributes.position, lineG.attributes.lum].forEach((x) => {
      (x as BufferAttribute).needsUpdate = true;
    });
  };

  const draw = (dt: number) => {
    // Souris absente : tout revient lentement au neutre. Doigt levé : un pointeur imaginaire flâne.
    const now = U.uT.value;
    const live = aim.on && t > 0.6;
    const wander = touch && !live;
    const wake = ease(U.uWake.value, live ? 1 : wander ? 0.4 : 0, live ? 2.6 : 1.5, dt);
    U.uWake.value = wake;
    if (wander) {
      aim.x = U.uHead.value.x + Math.sin(now * 0.43) * vw * 0.42;
      aim.y = U.uHead.value.y - vh * 0.04 + Math.sin(now * 0.61 + 1) * vh * 0.2;
    }
    if (!aim.seen && !wander) {
      aim.x = at.x = U.uHead.value.x;
      aim.y = at.y = U.uHead.value.y;
    }
    prev.x = at.x;
    prev.y = at.y;
    at.x = ease(at.x, aim.x, wander ? 2 : 11, dt);
    at.y = ease(at.y, aim.y, wander ? 2 : 11, dt);
    U.uMouse.value.set(at.x, at.y);

    // Inclinaison du portrait : amortie, bornée à 4 degrés.
    const tx = gyro.on && !live ? gyro.x : live ? clamp((at.x / vw) * 2 - 1, -1, 1) : 0;
    const ty = gyro.on && !live ? gyro.y : live ? clamp((at.y / vh) * 2 - 1, -1, 1) : 0;
    lean.x = ease(lean.x, tx, 3.2, dt);
    lean.y = ease(lean.y, ty, 3.2, dt);
    root.style.setProperty("--px", lean.x.toFixed(3));
    root.style.setProperty("--py", lean.y.toFixed(3));

    // Ouverture
    U.uRise.value = smooth(0.15, 2.1, t);
    U.uFlare.value = smooth(0.2, 1.5, t) * (1 - 0.82 * smooth(2, 4.2, t));
    U.uField.value = 0.12 * smooth(1, 2.4, t) + 0.88 * smooth(3, 5.2, t);
    U.uDust.value = 0.3 * smooth(1.6, 3, t) + 0.7 * smooth(3.6, 5, t);
    P.uCode.value = clamp((t - 2.15) / 1.5) * 5;
    P.uSign.value = smooth(3.5, 3.8, t) * (t < 3.95 && Math.sin(t * 70) > 0.4 ? 0.35 : 1);
    P.uCalm.value = smooth(6, 7.4, t);
    panelU.uShow.value = smooth(2.1, 3.6, t);
    panelU.uRest.value = smooth(5.7, 7.2, t);
    ringU.uRing.value = smooth(3.8, 5, t) * (1 - 0.62 * smooth(6, 7.6, t)) * (1 + 0.8 * wake * smooth(6, 7.6, t));

    // Le message naît quand le code a fini de s'écrire ; 30 images par seconde lui suffisent.
    const voice = clock();
    if (voice !== null && !still) {
      // L'audio avance par petits sauts : on le suit en douceur, sauf s'il s'éloigne vraiment.
      said = Math.abs(voice - said) > 0.15 ? voice : said + dt + (voice - said - dt) * 0.12;
      odd = !odd;
      if (said < 0) P.uMsg.value = ease(P.uMsg.value, 0, 9, dt);
      else if (odd) speak(said);
    } else if (t > 3.95) {
      said = Math.max(0, said + dt);
      odd = !odd;
      if (odd) speak(still ? show.still : said);
    }

    // Portrait
    const back = window.scrollY / vh;
    portrait.rotation.set(-lean.y * 0.05, lean.x * 0.07, 0);
    portrait.position.set(-lean.x * box.w * 0.011, -lean.y * box.h * 0.007 + Math.sin(now * 0.8) * box.h * 0.0016, (1 - smooth(0, 2.6, t)) * -90 + lean.x * lean.x * 6);
    P.uAt.value.set((at.x - vw / 2 - box.cx - portrait.position.x) / box.w + 0.5, (at.y - vh / 2 - box.cy - portrait.position.y) / box.h + 0.5);
    const dv = Math.hypot((at.x - U.uHead.value.x) / (box.w * 0.34), (at.y - U.uHead.value.y) / (box.h * 0.2));
    P.uNear.value = ease(P.uNear.value, wake * (1 - smooth(0.55, 2.1, dv)), 5, dt);

    // La caméra glisse d'un souffle : les plans se décalent selon leur profondeur.
    cam.position.set(lean.x * vw * 0.026, lean.y * vh * 0.022, dist);
    cam.lookAt(0, 0, 0);

    panels.position.y = back * vh * 0.12;
    cards.forEach((c, i) => {
      const { def, mesh } = c;
      const deep = (dist - def.z) / dist;
      const x = def.x * vw + U.uHead.value.x - vw / 2;
      const y = def.y * vh + (U.uHead.value.y - vh / 2) * 0.35;
      const dx = at.x - vw / 2 - x;
      const dy = at.y - vh / 2 - y;
      c.lit = ease(c.lit, wake * Math.exp(-(dx * dx + dy * dy) / (vw * vw * 0.018)), 4, dt);
      mesh.position.set((x - lean.x * 14 * deep) * deep, (y + Math.sin(now * 0.5 + c.seed) * 7) * deep, def.z + c.lit * 70);
      mesh.rotation.set(def.rx - lean.y * 0.1 + Math.sin(now * 0.4 + c.seed) * 0.02, def.ry + lean.x * 0.16, 0);
      const m = mesh.material.uniforms;
      const born = smooth(0, 1, (panelU.uShow.value * (cards.length + 2) - i) / 3);
      m.uScan.value = born * 1.02;
      m.uLit.value = c.lit;
      // Les deux grands panneaux laissent la place aux icônes et à la stack, puis au texte.
      const rest = 1 + (def.rest * 0.62 - 1) * (def.rest < 0.12 ? smooth(3.4, 4.3, t) : panelU.uRest.value);
      m.uA.value = born * (rest * 0.62 + c.lit * 0.3);
    });

    turn += dt * (0.085 + 0.05 * wake);
    ringU.uTurn.value = turn;
    ring.rotation.set(0.44 + lean.y * 0.12, 0, 0.13 - lean.x * 0.08);
    dustU.uM.value.set(at.x - vw / 2, at.y - vh / 2);

    moveNodes(dt, wake);

    // Eau : pas fixe de 1/60 s, quelle que soit la fréquence de l'écran.
    simU.uB.value.set(at.x / vw, at.y / vh);
    simU.uA.value.set(prev.x / vw, prev.y / vh);
    const speed = Math.hypot(at.x - prev.x, at.y - prev.y) / Math.max(dt, 0.004);
    ripple *= Math.pow(0.02, dt);
    simU.uForce.value = clamp(speed / 1500) * wake * (wander ? 0.35 : 1) + ripple;
    acc = Math.min(acc + dt, 0.05);
    while (acc >= 1 / 60) {
      acc -= 1 / 60;
      simulate();
    }
    U.uSim.value = simA.texture;

    pass.material = fieldM;
    renderer.setRenderTarget(fieldRT);
    renderer.render(passScene, flatCam);
    renderer.setRenderTarget(null);
    backM.uniforms.map.value = fieldRT.texture;
    pass.material = backM;
    renderer.clear();
    renderer.render(passScene, flatCam);
    renderer.render(world, cam);
  };

  const mark = () => {
    let n = 1;
    STEPS.forEach((s, i) => {
      if (t >= s) n = i + 1;
    });
    if (n !== step) {
      step = n;
      onStep(n);
    }
  };

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const raw = (now - last) / 1000;
    last = now;
    const dt = clamp(raw || 0.016, 0.001, 0.05);
    // Si la machine peine, on baisse la définition plutôt que de saccader.
    slow = raw > 0.024 && raw < 0.5 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 40 && ratio > 1) {
      ratio = Math.max(1, ratio - 0.35);
      slow = 0;
      measure();
    }
    if (t < END) {
      t = Math.min(END, t + dt * rate);
      mark();
    }
    U.uT.value += dt;
    draw(dt);
  };
  const run = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    if (still || !shown || document.hidden) return;
    if (held) return draw(1 / 60); // une image, pour que tout soit déjà en mémoire
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const poseStill = () => {
    t = END;
    U.uT.value = 12;
    mark();
    draw(1 / 60);
  };

  measure();
  const ro = new ResizeObserver(() => {
    measure();
    if (still) poseStill();
  });
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => {
    shown = e.isIntersecting;
    run();
  });
  io.observe(canvas);
  document.addEventListener("visibilitychange", run);

  if (still) poseStill();
  else {
    renderer.compile(world, cam);
    run();
  }

  return {
    pointer(x, y) {
      const first = !aim.on;
      aim.x = x;
      aim.y = vh - y;
      aim.on = true;
      if (first) {
        // Entrée dans la scène : la lumière naît sous le curseur, sans traverser l'écran.
        if (U.uWake.value < 0.05) {
          at.x = prev.x = aim.x;
          at.y = prev.y = aim.y;
        }
        aim.seen = true;
      }
    },
    leave() {
      aim.on = false;
    },
    tilt(x, y) {
      gyro.on = true;
      gyro.x = clamp(x, -1, 1);
      gyro.y = clamp(y, -1, 1);
    },
    play() {
      if (!held) return;
      held = false;
      t = 1.15; // on sort de la lumière : le visage est déjà éclairé
      run();
    },
    skip() {
      if (!held && t < END) rate = Math.max(rate, 6);
    },
    pulse(x, y) {
      at.x = prev.x = aim.x = x;
      at.y = prev.y = aim.y = vh - y;
      ripple = 1.6;
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", run);
      canvas.removeEventListener("webglcontextlost", lost);
      [simA, simB, fieldRT, photo, mask, screenT, ...texes, quad, unit, dustG, nodeG, lineG, ringBackG, ringFrontG, simM, fieldM, backM, portraitM, dustM, nodeM, lineM, ringM].forEach((d) => d.dispose());
      cards.forEach((c) => c.mesh.material.dispose());
      renderer.dispose();
    },
  };
}
