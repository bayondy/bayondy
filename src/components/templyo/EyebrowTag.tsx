import React from "react";

interface EyebrowTagProps {
  label: string;
}

export function EyebrowTag({ label }: EyebrowTagProps) {
  return (
    <span className="relative inline-flex w-fit rounded-md border-[1.5px] border-[#914bf1] bg-white px-2.5 py-1 shadow-tag">
      <span
        aria-hidden="true"
        className="absolute z-10 rounded-[2px] border-[1.5px] border-[#914bf1] bg-white"
        style={{ left: -4, top: -4, width: 6, height: 6 }}
      />
      <span
        aria-hidden="true"
        className="absolute z-10 rounded-[2px] border-[1.5px] border-[#914bf1] bg-white"
        style={{ right: -4, top: -4, width: 6, height: 6 }}
      />
      <span
        aria-hidden="true"
        className="absolute z-10 rounded-[2px] border-[1.5px] border-[#914bf1] bg-white"
        style={{ left: -4, bottom: -4, width: 6, height: 6 }}
      />
      <span
        aria-hidden="true"
        className="absolute z-10 rounded-[2px] border-[1.5px] border-[#914bf1] bg-white"
        style={{ right: -4, bottom: -4, width: 6, height: 6 }}
      />
      <span className="font-mono uppercase text-[10px] tracking-[0.16em] text-[#141414]">
        {label}
      </span>
    </span>
  );
}
