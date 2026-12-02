import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import { publicMediaUrl } from "@/lib/supabase/public";
import { cn } from "@/lib/utils";

/**
 * Image from the public-media bucket, or a branded pattern placeholder when the
 * record has no photo yet (we never use stock or invented imagery).
 */
export function MediaImage({
  path,
  alt,
  icon: Icon,
  label,
  className,
  warm = false,
  sizes = "(max-width: 768px) 100vw, 33vw",
  priority = false,
}: {
  path: string | null;
  alt: string;
  icon: LucideIcon;
  label?: string;
  className?: string;
  warm?: boolean;
  sizes?: string;
  priority?: boolean;
}) {
  const src = publicMediaUrl(path);
  if (src) {
    return (
      <div className={cn("relative overflow-hidden bg-mint", className)}>
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover transition-[scale] duration-700 ease-out group-hover:scale-[1.04] motion-reduce:group-hover:scale-100" />
      </div>
    );
  }
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2",
        warm
          ? "bg-[radial-gradient(circle_at_1px_1px,rgb(242_140_40/0.18)_1px,transparent_0)_0_0/16px_16px,linear-gradient(160deg,#FFEBD6_0%,#FFF6EC_45%,#E3F4E8_100%)] text-accent-ink"
          : "pattern-dots text-primary-ink",
        className,
      )}
      role="img"
      aria-label={alt}
    >
      <Icon className={cn("size-10", warm ? "text-[#D9761A]" : "text-primary")} strokeWidth={1.4} aria-hidden="true" />
      {label && <span className="text-[13px] font-semibold">{label}</span>}
    </div>
  );
}
