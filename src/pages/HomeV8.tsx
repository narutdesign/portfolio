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
