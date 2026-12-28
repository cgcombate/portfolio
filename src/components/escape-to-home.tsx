"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Navigates back to the index when Escape is pressed on a case study route. */
export function EscapeToHome() {
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented) {
        router.push("/");
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router]);

  return null;
}
