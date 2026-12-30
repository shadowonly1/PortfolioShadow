"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { cn } from "@/lib/utils";
import type { CardScene } from "./cardScene";

export type CardStage = {
  /** Lance la carte. Répond false si la 3D n'est pas disponible : on passe alors au repli CSS. */
  play: () => Promise<boolean>;
  orbit: (y: number, radius: number) => void;
  stop: () => void;
};

type Props = {
  visible: boolean;
  interactive: boolean;
  still: boolean;
  label: string;
  onPortal: (radius: number) => void;
  onDissolve: () => void;
  onOpened: () => void;
  onLost: () => void;
};

/** Scène WebGL partagée : la carte (scène 2), puis l'orbite de l'écran final. Three.js se charge après l'affichage. */
export const NFCCard3D = forwardRef<CardStage, Props>(function NFCCard3D(props, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<Promise<CardScene | null>>();
  const live = useRef(props);
  live.current = props;

  useEffect(() => {
    let dead = false;
    const canvas = canvasRef.current!;
    const load = import("./cardScene")
      .then(({ createCardScene }) =>
        createCardScene({
          canvas,
          still: live.current.still,
          onPortal: (r) => live.current.onPortal(r),
          onDissolve: () => live.current.onDissolve(),
          onOpened: () => live.current.onOpened(),
          onLost: () => live.current.onLost(),
        })
      )
      .then((scene) => {
        if (!dead) return scene;
        scene.dispose();
        return null;
      })
      .catch(() => null);
    sceneRef.current = load;
    return () => {
      dead = true;
      void load.then((s) => s?.dispose());
    };
  }, []);

  useImperativeHandle(ref, () => ({
    async play() {
      // Réseau trop lent : au bout de 4 s, on n'attend plus la 3D.
      const scene = await Promise.race([
        sceneRef.current ?? Promise.resolve(null),
        new Promise<null>((r) => setTimeout(() => r(null), 4000)),
      ]);
      scene?.play();
      return Boolean(scene);
    },
    orbit(y, radius) {
      void sceneRef.current?.then((s) => s?.orbit(y, radius));
    },
    stop() {
      void sceneRef.current?.then((s) => s?.stop());
    },
  }));

  const drag = useRef<{ x: number; y: number } | null>(null);
  return (
    <canvas
      ref={canvasRef}
      role={props.interactive ? "img" : undefined}
      aria-label={props.interactive ? props.label : undefined}
      aria-hidden={!props.interactive}
      onPointerDown={(e) => {
        drag.current = { x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        const dx = e.clientX - drag.current.x;
        const dy = e.clientY - drag.current.y;
        drag.current = { x: e.clientX, y: e.clientY };
        void sceneRef.current?.then((s) => s?.nudge(dx, dy));
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      className={cn(
        "absolute inset-0 z-10 h-full w-full touch-none transition-opacity duration-500",
        props.visible ? "opacity-100" : "opacity-0",
        props.interactive ? "cursor-grab" : "pointer-events-none"
      )}
    />
  );
});
