"use client";
/* eslint-disable @next/next/no-img-element -- plain <img> for the flags, like the original */

import { useEffect, useId, useRef, useState } from "react";
import styles from "./login.module.css";

// Same three options as the original login (Thai / English / Filipino, with flag icons).
// ORIGINAL: picking a language reloads the translations and saves it; this mockup only shows the choice.
const LANGS = [
  { value: "th", text: "Thai", img: "/icon/th.png" },
  { value: "en", text: "English", img: "/icon/en.png" },
  { value: "php", text: "Filipino", img: "/icon/php.png" },
];

export function LangSelect({ labelId }: { labelId: string }) {
  const [value, setValue] = useState("th");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const current = LANGS.find((l) => l.value === value) ?? LANGS[0];

  // Close when clicking anywhere else
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const choose = (i: number) => {
    setValue(LANGS[i].value);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open && (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      setActive(LANGS.indexOf(current));
      setOpen(true);
      return;
    }
    if (!open) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % LANGS.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i - 1 + LANGS.length) % LANGS.length);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(active);
    } else if (e.key === "Escape" || e.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div className={styles.lang} ref={rootRef}>
      <button
        type="button"
        className={`${styles.field} ${styles.langButton}`}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={labelId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => {
          setActive(LANGS.indexOf(current));
          setOpen((o) => !o);
        }}
        onKeyDown={onKeyDown}
      >
        <img src={current.img} width={18} height={18} alt="" />
        <span className={styles.langText}>{current.text}</span>
        <i className={`pi pi-chevron-down ${styles.langChevron}`} aria-hidden="true" />
      </button>

      {open && (
        <ul className={styles.langList} id={listId} role="listbox" aria-labelledby={labelId}>
          {LANGS.map((l, i) => (
            <li
              key={l.value}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={l.value === value}
              className={`${styles.langOption}${i === active ? ` ${styles.langOptionActive}` : ""}`}
              onPointerEnter={() => setActive(i)}
              onClick={() => choose(i)}
            >
              <img src={l.img} width={18} height={18} alt="" />
              {l.text}
              {l.value === value && <i className={`pi pi-check ${styles.langCheck}`} aria-hidden="true" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
