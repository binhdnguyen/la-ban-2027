"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { BrandMark } from "./brand-mark";

const chapters = [
  ["profile", "Hồ sơ"],
  ["decision", "12 lựa chọn"],
  ["programs", "Top 6"],
  ["salary", "Thu nhập"],
  ["admission", "Tuyển sinh"],
  ["roadmap", "Lộ trình"],
  ["evidence", "Tài liệu"],
  ["semiconductor", "Bán dẫn"],
] as const;

export function SiteHeader() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const stored = window.localStorage.getItem("la-ban-theme");
    const preferred = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const next = stored === "dark" || (!stored && preferred) ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    window.setTimeout(() => setTheme(next), 0);
  }, []);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("la-ban-theme", next);
  }

  return (
    <header className="site-header">
      <a className="site-header__brand" href="#top" aria-label="Về đầu trang">
        <BrandMark />
      </a>
      <nav className="chapter-nav" aria-label="Điều hướng nội dung">
        {chapters.map(([id, label]) => (
          <a key={id} href={`#${id}`}>
            {label}
          </a>
        ))}
      </nav>
      <button
        className="icon-button"
        type="button"
        onClick={toggleTheme}
        aria-label={theme === "light" ? "Bật giao diện tối" : "Bật giao diện sáng"}
        title={theme === "light" ? "Giao diện tối" : "Giao diện sáng"}
      >
        {theme === "light" ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
      </button>
    </header>
  );
}
