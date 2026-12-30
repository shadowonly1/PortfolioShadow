"use client";

import type { CardText } from "@/lib/card";
import type { Lang } from "@/lib/i18n";
import { LangSwitch } from "../LangSwitch";

const item = "pointer-events-auto flex h-11 items-center gap-2 px-2 text-[0.92rem] text-foreground/75 transition-colors hover:text-foreground";

/** Commandes discrètes, toujours au même endroit : langue et son à gauche, passer ou revoir à droite. */
export function ExperienceControls({
  t,
  lang,
  sound,
  onSound,
  onSkip,
  onReplay,
}: {
  t: CardText;
  lang: Lang;
  sound: boolean;
  onSound: () => void;
  onSkip?: () => void;
  onReplay?: () => void;
}) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-center justify-between px-3 pt-[max(0.6rem,env(safe-area-inset-top))]">
      <div className="flex items-center gap-1">
        <LangSwitch lang={lang} className="pointer-events-auto z-auto h-11 border-0 px-2 text-[0.8rem] tracking-[0.06em]" />
        <button type="button" onClick={onSound} aria-pressed={sound} aria-label={sound ? t.controls.soundOff : t.controls.soundOn} className={item}>
          <span aria-hidden className={sound ? "sound-bars sound-on" : "sound-bars"}>
            <i />
            <i />
            <i />
          </span>
          {t.controls.sound}
        </button>
      </div>
      {onSkip && (
        <button type="button" onClick={onSkip} className={item}>
          {t.controls.skip}
        </button>
      )}
      {onReplay && (
        <button type="button" onClick={onReplay} className={item}>
          {t.controls.replay}
        </button>
      )}
    </div>
  );
}
