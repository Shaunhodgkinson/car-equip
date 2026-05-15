import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export default function PremiumCard({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[1.75rem] border border-white/10 bg-white/[0.055] p-5 shadow-ambient backdrop-blur-xl sm:p-6",
        className,
      )}
      {...props}
    />
  );
}
