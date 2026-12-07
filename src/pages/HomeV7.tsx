import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import "@fontsource-variable/sora";
import { profile } from "@/data/content";
import "@/v7/v7.css";
import {
  Approach,
  Clients,
  Contact,
  CursorLight,
  Nav,
  Opening,
} from "@/v7/Sections";
import Voices from "@/v7/Voices";
import Work from "@/v7/Work";
import { initialTheme, saveTheme, ThemeContext, type Theme } from "@/v7/theme";

/** V7 "Afterglow": dark space, light as the only ornament. */
export default function HomeV7() {
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    saveTheme(next)
    const apply = () => flushSync(() => setTheme(next))
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (document.startViewTransition && !reduce) document.startViewTransition(apply)
    else apply()
  }

  useEffect(() => {
    document.title = `${profile.name} — ${profile.title}`;
  }, []);

  // Overscroll and the area behind the page match the active theme.
  useEffect(() => {
    const root = document.documentElement;
    const prev = {
      bg: root.style.backgroundColor,
      scheme: root.style.colorScheme,
    };
    root.style.backgroundColor = theme === "dark" ? "#0C0B10" : "#ECE6DE";
    root.style.colorScheme = theme;
    return () => {
      root.style.backgroundColor = prev.bg;
      root.style.colorScheme = prev.scheme;
    };
  }, [theme]);

  return (
    <ThemeContext.Provider value={theme}>
      <div id="top" tabIndex={-1} className="v7" data-theme={theme}>
        <a href="#main" className="v7-skip">
          Skip to content
        </a>
        <CursorLight />
        <Nav onToggleTheme={toggle} />
        <main id="main">
          <Opening />
          <Work />
          <Approach />
          <Voices />
          <Clients />
          <Contact />
        </main>
      </div>
    </ThemeContext.Provider>
  );
}
