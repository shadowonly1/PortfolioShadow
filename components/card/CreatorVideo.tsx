"use client";

import { forwardRef, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { CardText, IntroVideo } from "@/lib/card";
import { EASE } from "../Reveal";

type Props = {
  t: CardText;
  intro: IntroVideo;
  muted: boolean;
  /** La scène est à l'écran (portail ouvert ou en train de s'ouvrir). */
  active: boolean;
  blocked: boolean;
  onPlay: () => void;
  onEnd: () => void;
};

/**
 * Scène 3. Elimane apparaît dans l'iris du portail. La vidéo reste montée depuis l'entrée :
 * le toucher du visiteur l'autorise à se lancer plus tard, avec le son, même sur iPhone.
 */
export const CreatorVideo = forwardRef<HTMLDivElement, Props & { videoRef: React.RefObject<HTMLVideoElement> }>(
  function CreatorVideo({ t, intro, muted, active, blocked, onPlay, onEnd, videoRef }, ref) {
    const [time, setTime] = useState(0);
    const [ratio, setRatio] = useState(0);
    const line = intro.spoken ? undefined : t.lines.find((l) => time >= l.from && time < l.to);

    useEffect(() => {
      if (!active) return;
      let raf = 0;
      const tick = () => {
        const v = videoRef.current;
        if (v) {
          setTime(Math.round(v.currentTime * 5) / 5);
          setRatio(v.duration ? v.currentTime / v.duration : 0);
        }
        raf = window.setTimeout(tick, 120);
      };
      tick();
      return () => clearTimeout(raf);
    }, [active, videoRef]);

    return (
      <div ref={ref} aria-hidden={!active} style={{ clipPath: "circle(0px at 50% 36%)", visibility: "hidden" }} className="absolute inset-0 z-[5] bg-[#020204]">
        <video
          ref={videoRef}
          src={intro.src}
          poster={intro.poster}
          muted={muted}
          playsInline
          preload="none"
          aria-label={t.creator.label}
          onEnded={onEnd}
          onError={() => active && onEnd()}
          className="creator-film h-full w-full object-cover object-[50%_30%] landscape:object-contain"
        >
          {intro.track && <track kind="subtitles" src={intro.track} default />}
        </video>
        {!intro.spoken && (
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-[52%] bg-gradient-to-t from-[#020204] via-[#020204]/70 to-transparent" />
        )}

        <div className="creator-lines absolute inset-x-0 bottom-0 px-6 pb-[max(5.5rem,calc(env(safe-area-inset-bottom)+5rem))] text-center">
          <AnimatePresence mode="wait">
            {active && line && (
              <motion.p
                key={line.text}
                initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
                transition={{ duration: 0.55, ease: EASE }}
                className="mx-auto max-w-[19ch] text-balance font-display text-[clamp(1.65rem,7.6vw,2.9rem)] font-medium leading-[1.12] tracking-[-0.035em]"
              >
                {line.text}
              </motion.p>
            )}
          </AnimatePresence>
          {active && blocked && (
            <button type="button" onClick={onPlay} className="btn btn-solid mx-auto mt-6">
              {t.creator.play}
            </button>
          )}
        </div>

        <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-accent" style={{ transform: `scaleX(${ratio})`, transition: "transform 0.15s linear" }} />
      </div>
    );
  }
);
