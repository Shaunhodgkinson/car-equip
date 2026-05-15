import { cn } from "@/lib/utils";

export default function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block space-y-2", className)}>
      <span className="block text-sm font-medium text-bone">{label}</span>
      {hint ? <span className="block text-sm leading-6 text-muted">{hint}</span> : null}
      {children}
    </label>
  );
}
