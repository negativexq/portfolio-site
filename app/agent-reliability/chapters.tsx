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
    // one line, a third of the way down the window: the section that crosses it is the current one
    const observer = new IntersectionObserver(
      (entries) => {
        const entered = entries.find((entry) => entry.isIntersecting);
        if (!entered) return;
        const { chapter, dark: onDark } = (entered.target as HTMLElement).dataset;
        setCurrent(chapter || null);
        setDark(onDark !== undefined);
      },
      { rootMargin: "-33% 0px -67% 0px" },
    );
    document.querySelectorAll("[data-chapter]").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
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
