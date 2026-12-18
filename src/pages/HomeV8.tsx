import { useEffect, useRef } from "react";
import "@fontsource-variable/sora";
import { profile } from "@/data/content";
import "@/v8/v8.css";
import { Approach, Contact, Nav, Opening } from "@/v8/Sections";
import Voices from "@/v8/Voices";
import Work from "@/v8/Work";
import Glow from "@/v8/Glow";
import { useGround } from "@/v8/hooks";

/** V8 "Linework": one ink on porcelain; hairlines are the only ornament. */
export default function HomeV8() {
  const root = useRef<HTMLDivElement>(null);
  const section = useGround(root);
  useEffect(() => {
    document.title = `${profile.name} — ${profile.title}`;
    const root = document.documentElement;
    const prev = { bg: root.style.backgroundColor, scheme: root.style.colorScheme };
    root.style.backgroundColor = "#F1EBE3";
    root.style.colorScheme = "light";
    return () => {
      root.style.backgroundColor = prev.bg;
      root.style.colorScheme = prev.scheme;
    };
  }, []);

  // Arriving from a case study at /v8#id: land on the section once the pinned frames have their height.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const land = () => document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    const t = [80, 400].map((ms) => window.setTimeout(land, ms));
    document.fonts?.ready.then(land);
    return () => t.forEach(clearTimeout);
  }, []);

  return (
    <div ref={root} id="top" tabIndex={-1} className="v8" data-ground="paper">
      <a href="#main" className="v8-skip">
        Skip to content
      </a>
      <Glow />
      <Nav section={section} />
      <main id="main">
        <Opening />
        <Work />
        <Approach />
        <Voices />
        <Contact />
      </main>
    </div>
  );
}
