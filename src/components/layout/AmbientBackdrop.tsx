import React from "react";

export function AmbientBackdrop() {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Source lumineuse atmosphérique multi-plan en mode sombre */}
      <div
        className="absolute inset-0 opacity-100"
        style={{
          backgroundImage: "var(--canvas-ambient)",
          backgroundRepeat: "no-repeat",
        }}
      />

      {/* Profondeur basse subtile en mode sombre pour éviter un fond noir plat lors du défilement */}
      <div
        className="hidden dark:block absolute inset-x-0 bottom-0 h-[48vh] opacity-90"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 75% 65% at 50% 105%, rgba(30, 41, 69, 0.26) 0%, transparent 72%)",
          backgroundRepeat: "no-repeat",
        }}
      />

      {/* Trame architecturale avec points d'intersection calibrés */}
      <div
        className="absolute inset-x-0 top-0 h-[640px] opacity-30 dark:opacity-75"
        style={{
          backgroundImage:
            "radial-gradient(circle, var(--canvas-dots) 1px, transparent 1px), linear-gradient(to right, var(--canvas-grid) 1px, transparent 1px), linear-gradient(to bottom, var(--canvas-grid) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          WebkitMaskImage:
            "radial-gradient(ellipse 86% 78% at 50% 0%, #000 16%, transparent 82%)",
          maskImage:
            "radial-gradient(ellipse 86% 78% at 50% 0%, #000 16%, transparent 82%)",
        }}
      />

      {/* Liseré lumineux supérieur discret en mode sombre */}
      <div className="hidden dark:block absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
    </div>
  );
}

export default AmbientBackdrop;
