import React from "react";
import { cn } from "../../lib/utils";

export function Button({
  className,
  variant = "default",
  ...props
}) {
  const styles =
    variant === "outline"
      ? "border border-teal-400 text-teal-300 hover:bg-teal-600 hover:text-white"
      : "bg-teal-600 text-white hover:bg-teal-700";

  return (
    <button
      className={cn(
        "rounded-md px-4 py-2 font-medium transition-colors disabled:opacity-50",
        styles,
        className
      )}
      {...props}
    />
  );
}