import React from "react";
import { cn } from "../../lib/utils";

export function Label({ children, htmlFor, className = ""  }) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn("mb-1 block text-sm font-medium text-teal-300",
      className
  )}
    >
      {children}
    </label>
  );
}