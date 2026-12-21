import { About } from "@/components/About";
import { ChatBot } from "@/components/ChatBot";
import { Clients } from "@/components/Clients";
import { MobileCta } from "@/components/MobileCta";
import { Contact } from "@/components/Contact";
import { DesignShowcase } from "@/components/DesignShowcase";
import { Experience } from "@/components/Experience";
import { Expertise } from "@/components/Expertise";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { IntroFilm } from "@/components/IntroFilm";
import { SelectedWork } from "@/components/SelectedWork";
import { Showreel } from "@/components/Showreel";
import { Skills } from "@/components/Skills";
import { Statement } from "@/components/Statement";
import type { Lang } from "@/lib/i18n";

// Récit : identité → projets → expertise → stack → parcours → design → manifeste → clients → contact.
export default function Home({ params }: { params: { lang: Lang } }) {
  const { lang } = params;
  return (
    <>
      <Header lang={lang} home />
      <main id="main-content">
        <Hero lang={lang} />
        {/* Le reste de la page glisse sur le hero comme une feuille aux coins arrondis. */}
        <div data-theme="ink" className="relative z-10 -mt-10 overflow-hidden rounded-t-[2rem] bg-background sm:-mt-12 sm:rounded-t-[2.5rem]">
          <About lang={lang} />
          <IntroFilm lang={lang} />
          <Showreel lang={lang} />
          <SelectedWork lang={lang} />
          <Expertise lang={lang} />
          <Skills lang={lang} />
          <Experience lang={lang} />
          <DesignShowcase lang={lang} />
          <Statement lang={lang} />
          <Clients lang={lang} />
          <Contact lang={lang} />
        </div>
      </main>
      <Footer lang={lang} />
      <MobileCta lang={lang} />
      <ChatBot lang={lang} />
    </>
  );
}
