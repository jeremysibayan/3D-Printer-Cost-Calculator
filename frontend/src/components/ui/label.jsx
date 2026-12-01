<<<<<<< HEAD
import * as React from "react"
import { cn } from "cn"

function Label({
  className,
  ...props
}) {
  return (
    <label
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Label }
=======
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
>>>>>>> 817c57077891c8cf4ac656ff7e0c1200b6937ed6
