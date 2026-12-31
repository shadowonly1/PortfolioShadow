import { About } from "@/components/About";
import { ChatBot } from "@/components/ChatBot";
import { Clients } from "@/components/Clients";
import { Contact } from "@/components/Contact";
import { DesignShowcase } from "@/components/DesignShowcase";
import { Experience } from "@/components/Experience";
import { Expertise } from "@/components/Expertise";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { MobileCta } from "@/components/MobileCta";
import { SelectedWork } from "@/components/SelectedWork";
import { Showreel } from "@/components/Showreel";
import { Splash } from "@/components/Splash";
import { TechBand } from "@/components/TechBand";
import { Testimonials } from "@/components/Testimonials";
import { TextFx } from "@/components/TextFx";
import { getDictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";

// Récit en sept chapitres : ouverture → l'esprit → les projets → le métier → le parcours
// → showreel → design → scène finale.
export default function Home({ params }: { params: { lang: Lang } }) {
  const { lang } = params;
  return (
    <>
      <Splash sound={getDictionary(lang).sound.src} text={getDictionary(lang).splash} name={getDictionary(lang).hero.name.join(" ")} />
      <Header lang={lang} home />
      <main id="main-content">
        <Hero lang={lang} />
        <TechBand lang={lang} />
        <About lang={lang} />
        <SelectedWork lang={lang} />
        <Expertise lang={lang} />
        <Experience lang={lang} />
        <Showreel lang={lang} />
        <DesignShowcase lang={lang} />
        <Clients lang={lang} />
        <Testimonials lang={lang} />
        <Contact lang={lang} />
      </main>
      <Footer lang={lang} />
      <MobileCta lang={lang} />
      <ChatBot lang={lang} />
      <TextFx />
    </>
  );
}
