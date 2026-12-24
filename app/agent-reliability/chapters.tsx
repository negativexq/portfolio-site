"use client";

import { useEffect, useState } from "react";
import styles from "./page.module.css";

const chapters = [
  ["testing", "Testing"],
  ["versions", "Versions"],
  ["security", "Security"],
  ["mcp", "MCP"],
  ["data", "Personal data"],
  ["engineering", "Engineering"],
  ["release", "Release"],
  ["integrations", "Integrations"],
  ["articles", "Articles"],
] as const;

/** Shows where the reader is. It stays away until the opening is behind them. */
export function Chapters() {
  const [current, setCurrent] = useState<string | null>(null);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    // the section that a line a third of the way down the window runs through is the current one
    const sections = [...document.querySelectorAll<HTMLElement>("[data-chapter]")];
    const place = () => {
      const line = window.innerHeight * 0.33 + 1;
      const here = sections.findLast((section) => section.getBoundingClientRect().top <= line);
      setCurrent(here?.dataset.chapter || null);
      setDark(here?.dataset.dark !== undefined);
    };
    const first = requestAnimationFrame(place);
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
    };
  }, []);

  return (
    <nav className={styles.chapters} aria-label="Sections" data-shown={current ? "" : undefined} data-dark={dark ? "" : undefined}>
      <a className={styles.chaptersName} href="#top">AgentReliability</a>
      <ul>
        {chapters.map(([id, name]) => (
          <li key={id}><a href={`#${id}`} aria-current={current === id ? "location" : undefined}>{name}</a></li>
        ))}
      </ul>
    </nav>
  );
}
