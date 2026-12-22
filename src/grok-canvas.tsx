import { useEffect, useState } from "react";

export {
  useState,
  useMemo,
  useEffect,
  useRef,
} from "react";
export type {
  ChangeEvent,
  KeyboardEvent,
  PointerEvent,
  CSSProperties,
  ReactNode,
} from "react";

/** Standalone stand-in for the canvas host hook. */
export function useGrokTheme(): { kind: "light" | "dark" } {
  const query = "(prefers-color-scheme: dark)";
  const [kind, setKind] = useState<"light" | "dark">(() =>
    typeof window !== "undefined" && window.matchMedia && window.matchMedia(query).matches
      ? "dark"
      : "light",
  );
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia(query);
    const onChange = () => setKind(mq.matches ? "dark" : "light");
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return { kind };
}
