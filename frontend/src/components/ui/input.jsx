import React from "react";
import { cn } from "../../lib/utils";

export function Input({ className, type = "text", ...props }) {
  return (
    <input
      type={type}
      className={cn(
        "box-border w-full rounded-md border border-slate-300 bg-[#eef2ff] px-3 py-2 text-[#1b2025] focus:outline-none focus:ring-2 focus:ring-teal-400",
        className
      )}
      {...props}
    />
  );
}