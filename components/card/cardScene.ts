import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  BoxGeometry,
  PMREMGenerator,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  WebGLRenderer,
  type Texture,
} from "three";

/*
 * La carte NFC en 3D, aux vraies dimensions (85,6 × 54 mm, coins de 3,18 mm).
 * Elle entre, se montre, fait un demi-tour, puis se désagrège en particules bleues qui forment un
 * anneau. À l'accueil, l'anneau se couche autour de la tête d'Elimane (il passe derrière puis devant),
 * et un univers en mouvement s'allume dans la vitre de sa visière. Les zones vernies du fichier d'impression (visière, logo, nom, fil de lumière)
 * sont vernies ici aussi : elles accrochent la lumière, le reste est mat comme le soft-touch.
 */
const W = 8.56;
const H = 5.4;
const T = 0.1;
const R = 0.318;

// Moment (en secondes) de chaque temps fort.
const TURN = 2.7;
const TURN_END = 4.2;
const DISSOLVE = 4.7;
const DISSOLVE_SPAN = 1.35;
/** L'anneau est formé : l'accueil apparaît et l'anneau rejoint le portrait. */
const WELCOME = 6.55;

const NOISE = /* glsl */ `
  float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
  float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
  // Instant où un point de la carte s'efface : un front qui balaie la largeur, déchiqueté par le bruit.
  float front(vec2 p){ return (p.x/${W.toFixed(2)}+.5)*.62 + (vnoise(p*1.5)*.6+vnoise(p*5.)*.4)*.38; }
`;

/** Repères dans l'image du portrait, en fractions : centre de la visière, rayon de l'anneau. */
const VISOR_Y = 0.449;
const RING = 0.33;
const PORTRAIT_RATIO = 1148 / 1400;

/** Portrait affiché sous la scène 3D, en pixels : centre horizontal, haut, largeur. */
export type PortraitBox = { cx: number; top: number; width: number };

export type CardScene = {
  play: () => void;
  /** Accueil : l'anneau tourne autour du portrait, l'univers s'allume dans la visière. */
  welcome: (box: PortraitBox) => void;
  /** Léger décalage selon l'inclinaison du téléphone ou la souris, de -1 à 1. */
  look: (x: number, y: number) => void;
  nudge: (dx: number, dy: number) => void;
  dispose: () => void;
};

type Options = {
  canvas: HTMLCanvasElement;
  still: boolean;
  onDissolve: () => void;
  onWelcome: () => void;
  onLost: () => void;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const outExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

function roundedShape() {
  const s = new Shape();
  const x = -W / 2;
  const y = -H / 2;
  s.moveTo(x + R, y);
  s.lineTo(x + W - R, y);
  s.absarc(x + W - R, y + R, R, -Math.PI / 2, 0, false);
  s.lineTo(x + W, y + H - R);
  s.absarc(x + W - R, y + H - R, R, 0, Math.PI / 2, false);
  s.lineTo(x + R, y + H);
  s.absarc(x + R, y + H - R, R, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + R);
  s.absarc(x + R, y + R, R, Math.PI, Math.PI * 1.5, false);
  return s;
}

function faceGeometry(shape: Shape) {
  const g = new ShapeGeometry(shape, 10);
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = p.getX(i) / W + 0.5;
    uv[i * 2 + 1] = p.getY(i) / H + 0.5;
  }
  g.setAttribute("uv", new BufferAttribute(uv, 2));
  return g;
}

/** Studio de prise de vue minimal : une rampe bleue, un filet blanc froid, une lueur sous la carte. */
function studio() {
  const s = new Scene();
  const panel = (color: string, power: number, size: [number, number, number], pos: [number, number, number]) => {
    const m = new Mesh(new BoxGeometry(...size), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }));
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  panel("#315cff", 9, [2, 14, 0.1], [-9, 2, 5]);
  panel("#dfe8ff", 7, [10, 0.7, 0.1], [2, 9, 5]);
  panel("#315cff", 5, [1.2, 10, 0.1], [9, -1, 6]);
  panel("#0c1428", 3, [18, 6, 0.1], [0, -9, 2]);
  panel("#a7c5ff", 5, [0.5, 9, 0.1], [4, 2, 10]);
  return s;
}

/** Points de départ : la moitié sur toute la carte, l'autre moitié sur le logo et le fil de lumière du verso. */
function seeds(back: Texture, count: number) {
  const pos = new Float32Array(count * 3);
  const rnd = new Float32Array(count * 4);
  let bright: number[] = [];
  try {
    const c = document.createElement("canvas");
    c.width = 214;
    c.height = 135;
    const ctx = c.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(back.image as CanvasImageSource, 0, 0, c.width, c.height);
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    for (let i = 0; i < c.width * c.height; i++) if (d[i * 4 + 2] > 90) bright.push(i);
  } catch {
    bright = [];
  }
  for (let i = 0; i < count; i++) {
    let x = (Math.random() - 0.5) * (W - 0.1);
    let y = (Math.random() - 0.5) * (H - 0.1);
    let lit = 0;
    if (bright.length && i % 5 < 2) {
      const k = bright[(Math.random() * bright.length) | 0];
      // Le verso est vu retourné : son axe horizontal est inversé dans le repère de la carte.
      x = -(((k % 214) + Math.random()) / 214 - 0.5) * W;
      y = -((Math.floor(k / 214) + Math.random()) / 135 - 0.5) * H;
      lit = 1;
    }
    pos.set([x, y, -T / 2], i * 3);
    rnd.set([Math.random(), Math.random(), Math.random(), lit], i * 4);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(pos, 3));
  g.setAttribute("rnd", new BufferAttribute(rnd, 4));
  return g;
}

export async function createCardScene({ canvas, still, onDissolve, onWelcome, onLost }: Options): Promise<CardScene> {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  const lost = (e: Event) => {
    e.preventDefault();
    onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);

  const loader = new TextureLoader();
  let maps: Texture[];
  try {
    maps = await Promise.all(["front", "back", "front-finish", "back-finish", "portrait-mask"].map((n) => loader.loadAsync(`/card/${n}.webp`)));
  } catch (e) {
    canvas.removeEventListener("webglcontextlost", lost);
    renderer.dispose();
    throw e;
  }
  const [front, back, frontFinish, backFinish, mask] = maps;
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  [front, back].forEach((t) => {
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = aniso;
  });

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 200);
  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromScene(studio(), 0.02);
  scene.environment = env.texture;
  const key = new DirectionalLight("#cfdcff", 0.5);
  key.position.set(-4, 6, 10);
  scene.add(key);

  // --- Carte ---
  const uD = { value: 0 };
  const dissolving = <M extends MeshPhysicalMaterial>(m: M) => {
    m.onBeforeCompile = (s) => {
      s.uniforms.uD = uD;
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vLocal; uniform float uSide;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLocal = position; vLocal.x *= uSide;");
      s.uniforms.uSide = { value: m.userData.side ?? 1 };
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", `#include <common>\nvarying vec3 vLocal; uniform float uD;\n${NOISE}`)
        .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nfloat dt = front(vLocal.xy) - uD; if (dt < 0.) discard;")
        .replace(
          "#include <opaque_fragment>",
          "#include <opaque_fragment>\nfloat burn = uD > .001 ? smoothstep(.028, 0., dt) : 0.; gl_FragColor.rgb += burn*vec3(.1,.26,1.)*1.5;"
        );
    };
    return m;
  };
  const face = (map: Texture, finish: Texture, side: number) => {
    const m = new MeshPhysicalMaterial({
      color: "#1a1a1a",
      map,
      emissive: "#fff",
      emissiveMap: map,
      emissiveIntensity: 0.94,
      roughnessMap: finish, // canal vert : mat partout, lisse sous le vernis
      roughness: 1,
      metalness: 0,
      specularIntensity: 0.5,
      clearcoat: 1,
      clearcoatMap: finish, // canal rouge : le vernis sélectif
      clearcoatRoughness: 0.12,
      envMapIntensity: 0.85,
    });
    m.userData.side = side;
    return dissolving(m);
  };
  const shape = roundedShape();
  const faceG = faceGeometry(shape);
  const card = new Group();
  const frontMesh = new Mesh(faceG, face(front, frontFinish, 1));
  frontMesh.position.z = T / 2 + 0.002;
  const backMesh = new Mesh(faceG, face(back, backFinish, -1));
  backMesh.position.z = -T / 2 - 0.002;
  backMesh.rotation.y = Math.PI;
  const edgeG = new ExtrudeGeometry(shape, { depth: T - 0.03, bevelThickness: 0.015, bevelSize: 0.022, bevelSegments: 2, curveSegments: 10 });
  edgeG.translate(0, 0, -T / 2 + 0.015);
  const edge = dissolving(new MeshPhysicalMaterial({ color: "#5b7dff", metalness: 1, roughness: 0.2, envMapIntensity: 2.2, emissive: "#2b52ee", emissiveIntensity: 0.6 }));
  const edgeMesh = new Mesh(edgeG, edge);
  card.add(frontMesh, backMesh, edgeMesh);
  scene.add(card);

  // --- Particules ---
  const count = window.innerWidth < 800 ? 9000 : 13000;
  const pointsG = seeds(back, count);
  const u = {
    uP: { value: 0 },
    uT: { value: 0 },
    uCard: { value: card.matrixWorld },
    uRing: { value: 3 },
    uSpread: { value: 0.09 },
    uTilt: { value: 0 },
    uCenter: { value: new Vector3() },
    uFade: { value: 1 },
    uRoll: { value: 0 },
    uSize: { value: 30 },
    uFormed: { value: 0 },
  };
  const pointsM = new ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec4 rnd;
      uniform float uRoll, uP, uT, uRing, uSpread, uTilt, uSize, uFormed;
      uniform mat4 uCard; uniform vec3 uCenter;
      varying float vA; varying float vLit;
      ${NOISE}
      void main(){
        float age = uP - front(position.xy);
        float k = max(uFormed, smoothstep(0., .55 + rnd.x*.4, age));
        vec3 a = (uCard * vec4(position, 1.)).xyz;
        // Anneau : dense sur la ligne, quelques poussières autour.
        float off = (rnd.y - .5); off = off*abs(off)*4.;
        float ang = rnd.x*6.2832 + uT*(.22 + rnd.z*.3) + (1.-k)*2.4;
        float rad = uRing*(1. + off*uSpread*(rnd.z > .9 ? 5. : 1.));
        vec3 b = vec3(cos(ang)*rad, sin(ang)*rad, (rnd.z-.5)*uSpread*uRing*1.5);
        float c = cos(uTilt), s = sin(uTilt);
        b = vec3(b.x, b.y*c - b.z*s, b.y*s + b.z*c);
        float rc = cos(uRoll), rs = sin(uRoll);
        b = vec3(b.x*rc - b.y*rs, b.x*rs + b.y*rc, b.z) + uCenter;
        vec3 p = mix(a, b, k);
        float lift = sin(3.1416*k);
        p += lift*vec3(sin(rnd.y*20.+uT*1.3)*.9, cos(rnd.z*18.+uT)*.9 + .5, (rnd.x-.35)*3.2);
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize*(.5 + rnd.z*rnd.z*1.3)/-mv.z;
        vA = smoothstep(0., .03, max(age, uFormed)) * (.35 + .65*rnd.y) * (.75 + .25*sin(uT*2. + rnd.x*40.));
        vLit = max(rnd.w*(1.-k*.6), step(.93, rnd.y));
      }`,
    fragmentShader: /* glsl */ `
      uniform float uFade; varying float vA; varying float vLit;
      void main(){
        float d = length(gl_PointCoord-.5);
        float a = smoothstep(.5, .08, d)*vA*uFade;
        if (a < .01) discard;
        vec3 c = mix(vec3(.05,.13,1.), vec3(.42,.62,1.), vLit);
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }`,
  });
  const points = new Points(pointsG, pointsM);
  points.frustumCulled = false;
  points.visible = false;
  points.renderOrder = 3;
  scene.add(points);

  // --- Accueil ---
  // Silhouette invisible : elle cache la moitié de l'anneau et les étoiles qui passent derrière la tête.
  const planeG = new PlaneGeometry(1, PORTRAIT_RATIO);
  const silhouetteM = new ShaderMaterial({
    uniforms: { map: { value: mask } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "uniform sampler2D map; varying vec2 vUv; void main(){ if (texture2D(map, vUv).g < .5) discard; gl_FragColor = vec4(0.); }",
  });
  silhouetteM.colorWrite = false;
  const silhouette = new Mesh(planeG, silhouetteM);
  silhouette.renderOrder = 1;

  // L'univers dans la visière : une galaxie s'allume, puis s'efface pour laisser lire le code de la photo.
  const v = { map: { value: mask }, uT: u.uT, uOn: { value: 0 }, uDim: { value: 1 }, uLook: { value: new Vector3() } };
  const universeM = new ShaderMaterial({
    uniforms: v,
    transparent: true,
    premultipliedAlpha: true,
    depthWrite: false,
    depthTest: false,
    blending: AdditiveBlending,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: /* glsl */ `
      uniform sampler2D map; uniform float uT, uOn, uDim; uniform vec3 uLook; varying vec2 vUv;
      ${NOISE}
      float fbm(vec2 p){ float a = .5, r = 0.; for (int i=0;i<4;i++){ r += a*vnoise(p); p = p*2.03+vec2(7.1,3.7); a *= .5; } return r; }
      void main(){
        float glass = texture2D(map, vUv).r;
        if (glass < .01 || uOn <= 0.) discard;
        vec2 p = (vUv - vec2(.5, ${(1 - VISOR_Y).toFixed(3)}))*vec2(1., ${PORTRAIT_RATIO.toFixed(3)})*8.;
        p += uLook.xy*.35;
        // La vitre est bombée : l'image s'écarte vers les bords.
        p *= 1. + dot(p,p)*.05;
        float r = length(p);
        float ang = atan(p.y, p.x);
        // Galaxie vue de trois quarts : deux bras spiraux, creusés par du bruit, autour d'un cœur clair
        vec2 q = vec2(p.x*.92 + p.y*.38, p.y*1.75 - p.x*.3);
        float gr = length(q);
        float ga = atan(q.y, q.x);
        float dust = fbm(q*1.7 + vec2(uT*.03, 0.));
        float arms = pow(.5 + .5*cos(2.*ga + 3.6*log(gr+.12) + uT*.16 + dust*1.8), 2.2);
        float disc = exp(-gr*1.05);
        vec3 c = mix(vec3(.03,.1,.75), vec3(.35,.55,1.), arms*disc*1.4)*arms*disc*(.35 + dust*1.5);
        c += vec3(.75,.86,1.)*exp(-gr*7.)*1.1 + vec3(.12,.26,1.)*exp(-gr*2.4)*.55;
        c += vec3(.02,.05,.3)*smoothstep(.35,.9,fbm(p*1.1 - uT*.02))*.9;
        // Étoiles qui viennent vers nous, sur trois profondeurs
        for (int i=0;i<3;i++){
          float z = fract(uT*.055 + float(i)/3.);
          vec2 g = p*mix(8., 1.6, z) + float(i)*17.3;
          vec2 id = floor(g); vec2 f = fract(g) - .5;
          float h = h21(id);
          vec2 o = (vec2(fract(h*91.7), fract(h*57.3)) - .5)*.8;
          float size = .03 + .06*fract(h*33.1);
          float s = smoothstep(size, 0., length(f - o))*step(.72, h);
          c += mix(vec3(.4,.6,1.), vec3(1.), fract(h*13.7))*s*smoothstep(0.,.3,z)*smoothstep(1.,.75,z)*1.6;
        }
        // Allumage : l'image s'ouvre depuis le centre.
        float open = smoothstep(uOn*3.6, uOn*3.6 - .9, r);
        gl_FragColor = vec4(c*open*glass*uDim, 1.);
        #include <colorspace_fragment>
        // Lumière ajoutée à la photo : là où il n'y a rien, la vitre d'origine reste visible.
        gl_FragColor.a = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));
      }`,
  });
  const universe = new Mesh(planeG, universeM);
  universe.renderOrder = 2;
  const portrait = new Group();
  portrait.add(silhouette, universe);
  portrait.visible = false;
  scene.add(portrait);

  // Champ d'étoiles lointain, derrière lui.
  const FAR = 60;
  const starsG = new BufferGeometry();
  const starCount = 420;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) starPos.set([(Math.random() - 0.5) * 60, (Math.random() - 0.5) * 60, Math.random()], i * 3);
  starsG.setAttribute("position", new BufferAttribute(starPos, 3));
  const st = { uT: u.uT, uFade: { value: 0 }, uSize: { value: 2 }, uLook: v.uLook };
  const starsM = new ShaderMaterial({
    uniforms: st,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uT, uSize; uniform vec3 uLook; varying float vA;
      void main(){
        float z = fract(position.z + uT*.018);
        vec4 mv = modelViewMatrix*vec4(position.xy + uLook.xy*(1.-z)*-1.2, (z-1.)*${FAR.toFixed(1)} - 1., 1.);
        gl_Position = projectionMatrix*mv;
        gl_PointSize = uSize*(.55 + fract(position.x*7.3)*.9)*(.7 + z*.6);
        vA = smoothstep(0.,.3,z)*smoothstep(1.,.85,z)*(.25 + .75*fract(position.y*5.7));
      }`,
    fragmentShader: /* glsl */ `
      uniform float uFade; varying float vA;
      void main(){ float a = smoothstep(.5,.1,length(gl_PointCoord-.5))*vA*uFade; if (a<.01) discard; gl_FragColor = vec4(.5,.68,1.,a); }`,
  });
  const stars = new Points(starsG, starsM);
  stars.frustumCulled = false;
  stars.visible = false;
  stars.renderOrder = 1.5;
  scene.add(stars);

  // --- Cadrage ---
  let vw = 1;
  let vh = 1;
  let dist = 30;
  let ratio = 1;
  let pxPerUnit = 1;
  const measure = () => {
    vw = canvas.clientWidth || window.innerWidth;
    vh = canvas.clientHeight || window.innerHeight;
    renderer.setPixelRatio(ratio);
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    // La carte occupe 84 % de la largeur sur un téléphone, et reste sous la moitié de la hauteur ailleurs.
    dist = Math.max(W / 0.84 / (2 * tan * camera.aspect), H / 0.46 / (2 * tan));
    camera.position.set(0, 0, dist);
    camera.far = dist * 4;
    camera.updateProjectionMatrix();
    pxPerUnit = vh / (2 * tan * dist);
    // Taille d'un grain : environ 3 px à l'écran.
    u.uSize.value = 2.9 * ratio * dist;
    st.uSize.value = 2.1 * ratio;
  };
  ratio = Math.min(2, window.devicePixelRatio || 1);
  measure();
  const ro = new ResizeObserver(() => {
    measure();
    if (mode === "orbit") applyOrbit();
    if (!raf && mode !== "off") frame(performance.now());
  });
  ro.observe(canvas);

  // --- Boucle ---
  let mode: "off" | "card" | "orbit" = "off";
  let raf = 0;
  let last = 0;
  let t = 0;
  let orbitT = 0;
  let dissolved = false;
  let welcomed = false;
  // Position visée par l'orbite ; `glide` va de 0 (anneau de face) à 1 (couché autour de la tête).
  let box: PortraitBox = { cx: 0, top: 0, width: 0 };
  const gaze = { x: 0, y: 0, tx: 0, ty: 0 };
  let glide = 1;
  const drag = { x: 0, y: 0, tx: 0, ty: 0 };
  // Si le téléphone peine, on baisse la définition plutôt que de saccader.
  let slow = 0;

  const applyOrbit = () => {
    const g = smooth(0, 1, glide);
    const base = Math.min(vw, vh) * 0.36;
    const cx = box.cx - vw / 2;
    const cy = vh / 2 - (box.top + box.width * PORTRAIT_RATIO * (VISOR_Y + 0.045));
    u.uCenter.value.set((cx * g) / pxPerUnit, (cy * g) / pxPerUnit, 0);
    u.uRing.value = (base + (box.width * RING - base) * g) / pxPerUnit;
    u.uTilt.value = (1.27 + Math.sin(u.uT.value * 0.35) * 0.03 + gaze.y * 0.07) * g;
    u.uRoll.value = (-0.2 + Math.sin(u.uT.value * 0.27) * 0.025 - gaze.x * 0.05) * g;
    portrait.scale.setScalar(box.width / pxPerUnit);
    portrait.position.set(cx / pxPerUnit, (vh / 2 - (box.top + (box.width * PORTRAIT_RATIO) / 2)) / pxPerUnit, 0);
  };

  const frame = (now: number) => {
    raf = 0;
    if (mode === "off") return;
    const raw = (now - last) / 1000;
    const dt = Math.min(0.05, raw || 0.016);
    last = now;
    if (raw > 0.034 && raw < 0.5) slow++;
    else slow = Math.max(0, slow - 1);
    if (slow > 25 && ratio > 1) {
      ratio = Math.max(1, ratio - 0.5);
      slow = 0;
      measure();
    }
    t += dt;
    u.uT.value += dt;

    if (mode === "card") {
      drag.tx *= Math.pow(0.12, dt);
      drag.ty *= Math.pow(0.12, dt);
      drag.x += (drag.tx - drag.x) * Math.min(1, dt * 9);
      drag.y += (drag.ty - drag.y) * Math.min(1, dt * 9);

      const enter = outExpo(clamp(t / 1.9));
      const turn = smooth(TURN, TURN_END, t);
      const breath = Math.sin(t * 1.1);
      card.position.set(0, (1 - enter) * -3 + breath * 0.08, (1 - enter) * -dist * 0.9 + Math.sin(turn * Math.PI) * -1.2);
      card.rotation.set(
        (1 - enter) * 1.1 - 0.1 + breath * 0.03 + drag.y,
        (1 - enter) * -1.9 + 0.34 - t * 0.16 * (1 - turn) + turn * (Math.PI - 0.12) + (t > TURN_END ? (t - TURN_END) * 0.06 : 0) + drag.x,
        -0.06 + Math.sin(turn * Math.PI) * 0.12
      );
      card.updateMatrixWorld();

      const p = (t - DISSOLVE) / DISSOLVE_SPAN;
      if (p > 0) {
        if (!dissolved) {
          dissolved = true;
          points.visible = true;
          onDissolve();
        }
        uD.value = Math.min(1.05, p);
        u.uP.value = p;
        card.visible = p < 1.05;
      }

      glide = 0;
      applyOrbit();
      if (t > WELCOME && !welcomed) {
        welcomed = true;
        onWelcome();
      }
    } else {
      orbitT += dt;
      glide = Math.min(1, glide + dt / 1.35);
      u.uP.value += dt / DISSOLVE_SPAN;
      gaze.x += (gaze.tx - gaze.x) * Math.min(1, dt * 4);
      gaze.y += (gaze.ty - gaze.y) * Math.min(1, dt * 4);
      v.uLook.value.set(gaze.x, gaze.y, 0);
      v.uOn.value = smooth(0.7, 2.3, orbitT);
      v.uDim.value = 1 - smooth(2.4, 4.2, orbitT);
      st.uFade.value = clamp((orbitT - 0.3) / 1.6);
      applyOrbit();
      const inn = outExpo(clamp(orbitT / 2.2));
      if (u.uFormed.value) {
        // Arrivée directe : les grains se rassemblent.
        u.uFade.value = clamp(orbitT / 1.2);
        u.uSpread.value = 0.09 + (1 - inn) * 0.9;
      }
      if (still && orbitT > 0.2) {
        // Mouvement réduit : une seule image, posée.
        u.uFade.value = 1;
        u.uSpread.value = 0.09;
        v.uOn.value = 1;
        v.uDim.value = 0;
        st.uFade.value = 1;
        renderer.render(scene, camera);
        return;
      }
    }
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };
  const run = () => {
    cancelAnimationFrame(raf);
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else if (mode !== "off") run();
  };
  document.addEventListener("visibilitychange", onVisibility);

  // Première image compilée d'avance : pas d'à-coup au toucher.
  renderer.compile(scene, camera);

  return {
    play() {
      mode = "card";
      t = 0;
      dissolved = false;
      welcomed = false;
      uD.value = 0;
      u.uP.value = 0;
      u.uFormed.value = 0;
      u.uTilt.value = 0;
      u.uFade.value = 1;
      u.uSpread.value = 0.09;
      u.uCenter.value.set(0, 0, 0);
      card.visible = true;
      points.visible = false;
      portrait.visible = false;
      stars.visible = false;
      u.uRoll.value = 0;
      run();
    },
    welcome(next) {
      box = next;
      if (mode !== "orbit") {
        // Après la carte, les mêmes particules glissent autour de lui ; sinon elles s'y rassemblent.
        const flowing = mode === "card" && welcomed;
        glide = flowing ? 0 : 1;
        u.uFormed.value = flowing ? 0 : 1;
        if (!flowing) u.uFade.value = 0;
        orbitT = 0;
        mode = "orbit";
      }
      card.visible = false;
      points.visible = true;
      portrait.visible = true;
      stars.visible = true;
      if (!raf) run();
      else applyOrbit();
    },
    look(x, y) {
      gaze.tx = clamp(x, -1, 1);
      gaze.ty = clamp(y, -1, 1);
    },
    nudge(dx, dy) {
      drag.tx = clamp(drag.tx + dx * 0.007, -0.9, 0.9);
      drag.ty = clamp(drag.ty + dy * 0.005, -0.6, 0.6);
    },
    dispose() {
      mode = "off";
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", lost);
      maps.forEach((m) => m.dispose());
      env.dispose();
      pmrem.dispose();
      faceG.dispose();
      edgeG.dispose();
      pointsG.dispose();
      pointsM.dispose();
      planeG.dispose();
      silhouetteM.dispose();
      universeM.dispose();
      starsG.dispose();
      starsM.dispose();
      edge.dispose();
      frontMesh.material.dispose();
      backMesh.material.dispose();
      renderer.dispose();
    },
  };
}
