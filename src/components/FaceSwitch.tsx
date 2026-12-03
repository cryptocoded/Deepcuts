"use client";

import { useEffect, useState } from "react";

/**
 * Style tile only: flips the display typeface between the two candidates.
 * `?face=shoulders` or `?face=fraunces` in the address sets it; the choice is
 * kept in localStorage so it survives moving between pages. Delete this once
 * Will has picked a face.
 */
const FACES = [
  { id: "shoulders", label: "Big Shoulders" },
  { id: "fraunces", label: "Fraunces" },
] as const;
type FaceId = (typeof FACES)[number]["id"];
const isFace = (v: string | null): v is FaceId => FACES.some((f) => f.id === v);

export function FaceSwitch() {
  const [face, setFace] = useState<FaceId>("shoulders");

  useEffect(() => {
    const fromUrl = new URLSearchParams(location.search).get("face");
    const stored = localStorage.getItem("face");
    const initial = isFace(fromUrl) ? fromUrl : isFace(stored) ? stored : "shoulders";
    setFace(initial);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.face = face;
    localStorage.setItem("face", face);
  }, [face]);

  return (
    <div className="face-switch" role="group" aria-label="Display typeface (style tile)">
      {FACES.map((f) => (
        <button key={f.id} type="button" aria-pressed={face === f.id} onClick={() => setFace(f.id)}>
          {f.label}
        </button>
      ))}
    </div>
  );
}
