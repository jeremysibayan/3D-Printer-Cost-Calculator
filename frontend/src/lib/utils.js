<<<<<<< HEAD
export { cn } from "cn"
=======
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
>>>>>>> 817c57077891c8cf4ac656ff7e0c1200b6937ed6
