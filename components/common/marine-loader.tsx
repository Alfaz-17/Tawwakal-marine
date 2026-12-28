"use client"

import React from "react";

export const MarineLoader = ({ message = "Loading..." }: { message?: string }) => {
  return (
    <div className="w-full h-[350px] flex justify-center items-center" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-3">
        <div className="w-12 h-12 border-4 border-[#008C95]/20 border-t-[#008C95] rounded-full animate-spin" />
        <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
          {message}
        </span>
      </div>
    </div>
  );
};
