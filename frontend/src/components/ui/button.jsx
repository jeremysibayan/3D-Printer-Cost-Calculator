// For on-page buttons (ex: delete or save)
import React from "react";
import { cn } from "../../lib/utils";

export function Button({
  className,
  variant = "default",
  ...props
}) {
  const styles = {
    default: "bg-teal-600 text-white hover:bg-teal-700",

    outline:
      "border border-teal-400 text-teal-300 hover:bg-teal-600 hover:text-white",

    delete_button:
      "bg-red-600 text-white hover:bg-red-700",
  };

  return (
    <button
      className={cn(
        "rounded-md px-4 py-2 font-medium transition-colors disabled:opacity-50",
        styles[variant] || styles.default,
        className
      )}
      {...props}
    />
  );
}