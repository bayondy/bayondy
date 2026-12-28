import React from "react";

export function AmbientBackdrop() {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none hidden dark:block"
      aria-hidden="true"
    >
      <div
        className="absolute inset-0 opacity-100"
        style={{
          backgroundImage: "var(--canvas-ambient)",
          backgroundRepeat: "no-repeat",
        }}
      />
    </div>
  );
}

export default AmbientBackdrop;
