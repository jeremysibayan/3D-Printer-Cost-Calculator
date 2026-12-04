// For on-page buttons (ex: delete or save)
import React from "react";
import { cn } from "../../lib/utils";

export function Button({
  className,
  variant = "default",
  ...props
}) {
  const styles = {
    default: "bg-teal-600 text-white hover:bg-teal-700", //teal regular

    outline:
      "border border-teal-400 bg-transparent text-teal-300 hover:bg-teal-600 hover:text-white", //transprent background with outline

    delete_button:
      "bg-red-600 text-white hover:bg-red-700", //red delete button

    orange_button: "bg-[#F2542D] text-white hover:bg-[#C14324]", //orange variant of the default button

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