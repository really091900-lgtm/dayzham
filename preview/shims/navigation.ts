import { useEffect, useState } from "react";
import { currentPath } from "../router";
export function usePathname() {
  const [p, setP] = useState(currentPath());
  useEffect(() => {
    const on = () => setP(currentPath());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return p;
}
export function notFound(): never { throw new Error("NOT_FOUND"); }
