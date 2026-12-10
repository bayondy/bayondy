import React from "react";

export function AmbientBackdrop() {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Source lumineuse unique et discrète en tête de page — sans halos multicolores ni cercles orbitaux */}
      <div
        className="absolute inset-0 opacity-100"
        style={{
          backgroundImage: "var(--canvas-ambient)",
          backgroundRepeat: "no-repeat",
        }}
      />

      {/* Trame architecturale légère limitée au haut de la page */}
      <div
        className="absolute inset-x-0 top-0 h-[560px] opacity-25 dark:opacity-50"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--canvas-grid) 1px, transparent 1px), linear-gradient(to bottom, var(--canvas-grid) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 75% at 50% 0%, #000 10%, transparent 78%)",
          maskImage:
            "radial-gradient(ellipse 80% 75% at 50% 0%, #000 10%, transparent 78%)",
        }}
      />
    </div>
  );
}

export default AmbientBackdrop;
