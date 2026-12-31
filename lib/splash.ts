/*
 * Écran d'ouverture : lien entre l'intro (components/Splash.tsx) et l'accueil 3D.
 * L'attribut data-splash de <html> est posé par un petit script, avant le premier affichage :
 * "" pendant l'intro, "open" quand l'accueil doit démarrer, absent le reste du temps.
 */
const ATTR = "data-splash";
const EVENT = "splash:reveal";
let ready = false;

/** L'accueil est chargé et prêt à s'animer. */
export const heroReady = () => {
  ready = true;
};
export const isHeroReady = () => ready;
/** L'intro cache-t-elle encore l'accueil ? */
export const isSplashOn = () => document.documentElement.getAttribute(ATTR) === "";

/** Appelle cb quand l'accueil devient visible (tout de suite s'il n'y a pas d'intro). */
export function onReveal(cb: () => void): () => void {
  if (!isSplashOn()) {
    cb();
    return () => undefined;
  }
  window.addEventListener(EVENT, cb, { once: true });
  return () => window.removeEventListener(EVENT, cb);
}
export function reveal() {
  if (!isSplashOn()) return;
  document.documentElement.setAttribute(ATTR, "open");
  window.dispatchEvent(new Event(EVENT));
}
export const endSplash = () => document.documentElement.removeAttribute(ATTR);

export const SPLASH_SEEN = "splash-seen";
/**
 * Une fois par visite, à l'arrivée sur l'accueil seulement. Jamais pour un lien direct vers une section,
 * ni si les animations sont réduites, ni pour les robots (le contenu de la page est le même).
 */
export const SPLASH_SCRIPT = `try{if(!sessionStorage.getItem("${SPLASH_SEEN}")&&!location.hash&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!/bot|crawl|spider|lighthouse/i.test(navigator.userAgent))document.documentElement.setAttribute("${ATTR}","")}catch(e){}`;
