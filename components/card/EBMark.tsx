import { cn } from "@/lib/utils";

/** Monogramme EB : un métal froid, avec un reflet qui passe lentement. */
export function EBMark({ className }: { className?: string }) {
  return <span aria-hidden className={cn("eb-metal block aspect-[1.8]", className)} />;
}
