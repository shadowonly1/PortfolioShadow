"use client";

import { useEffect, useState } from "react";
import { profile } from "@/lib/data";
import type { Lang } from "@/lib/i18n";
import { useScrollingDown } from "@/lib/useScrollIntent";

/**
 * Barre d'action collée en bas de l'écran, sur mobile seulement : elle apparaît après l'accueil quand
 * on remonte, et s'efface pendant la lecture, sur la section contact et sur le pied de page. Laisse la place au bouton du chat, à droite.
 */
export function MobileCta({ lang, href = "#contact" }: { lang: Lang; href?: string }) {
  const [show, setShow] = useState(false);
  const down = useScrollingDown();
  const whatsapp = `https://wa.me/${profile.phone.replace(/\D/g, "")}`;

  useEffect(() => {
    const contact = document.getElementById("contact");
    let contactVisible = false;
    const footer = document.querySelector("footer");
    const update = () =>
      setShow(
        window.scrollY > window.innerHeight * 0.8 &&
          !contactVisible &&
          (!footer || footer.getBoundingClientRect().top > window.innerHeight - 40)
      );
    const observer = contact
      ? new IntersectionObserver(([entry]) => {
          contactVisible = entry.isIntersecting;
          update();
        })
      : null;
    if (contact && observer) observer.observe(contact);
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", update);
      observer?.disconnect();
    };
  }, []);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-[55] bg-gradient-to-t from-background via-background/90 to-transparent px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-10 pr-[4.5rem] transition-all duration-500 ease-out sm:hidden ${
        show && !down ? "translate-y-0 opacity-100" : "pointer-events-none invisible translate-y-6 opacity-0"
      }`}
    >
      <div className="flex items-center gap-2">
        <a
          href={href}
          className="flex h-11 flex-1 items-center justify-center gap-2 bg-accent text-sm font-semibold text-white active:scale-[0.98]"
        >
          {lang === "fr" ? "Démarrer un projet" : "Start a project"}
          <span aria-hidden>→</span>
        </a>
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp"
          className="flex h-11 w-11 items-center justify-center border border-line/20 bg-background/90 text-foreground"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden fill="currentColor">
            <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.98L2 22l5.17-1.5A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-3.07.89.9-3-.2-.31A8.2 8.2 0 1 1 12.04 20.1Zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.55.12-.16.25-.63.8-.78.96-.14.16-.29.18-.53.06a6.7 6.7 0 0 1-3.34-2.92c-.25-.43.25-.4.72-1.34.08-.16.04-.3-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.3 2.73 2.73 0 0 0-.85 2.03 4.74 4.74 0 0 0 1 2.52 10.85 10.85 0 0 0 4.16 3.67c1.55.67 2.16.73 2.94.61.48-.07 1.46-.6 1.67-1.17.2-.58.2-1.07.14-1.17-.06-.1-.22-.16-.47-.28Z" />
          </svg>
        </a>
      </div>
    </div>
  );
}
