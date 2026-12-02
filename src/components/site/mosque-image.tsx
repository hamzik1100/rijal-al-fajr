import { Building2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { publicMediaUrl } from "@/lib/supabase/public";
import { cn } from "@/lib/utils";
import { MediaImage } from "./media-image";
import { PatternMark } from "./page-hero";

/** A mosque's photo, or the glowing "رجال الفجر" cover while it has none. */
export function MosqueImage({
  path,
  name,
  className,
  sizes,
  priority,
}: {
  path: string | null;
  name: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const t = useTranslations("Cards");
  if (publicMediaUrl(path)) {
    return <MediaImage path={path} alt={name} icon={Building2} className={className} sizes={sizes} priority={priority} />;
  }
  return <MosqueCover label={`${name} — ${t("noPhoto")}`} className={className} />;
}

/**
 * Our own artwork: dawn light, the geometric ornament and the name. It never
 * draws a building, so nobody can mistake it for the mosque itself. The words
 * are live text, and they scale with the cover (cqw), not the screen.
 */
function MosqueCover({ label, className }: { label: string; className?: string }) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        "scene @container relative isolate flex items-center justify-center bg-[linear-gradient(180deg,#071D12_0%,#0D4726_52%,#0B3A20_100%)]",
        className,
      )}
    >
      <div className="cover-stars absolute inset-0 -z-10" />
      {/* The light: it comes on once, and brightens when its card is hovered. */}
      <div className="cover-glow absolute inset-0 -z-10 bg-[radial-gradient(ellipse_56%_92%_at_50%_100%,rgb(255_205_125/0.95)_0%,rgb(250_160_60/0.7)_24%,rgb(242_140_40/0.3)_50%,transparent_76%)] opacity-90 transition-opacity duration-500 group-hover:opacity-100" />
      <PatternMark className="absolute top-1/2 left-1/2 -z-10 h-[165%] w-auto -translate-1/2 opacity-40" stroke="#FFD9A3" />
      <svg
        viewBox="0 0 200 50"
        className="absolute bottom-0 left-1/2 -z-10 w-[min(44%,260px)] -translate-x-1/2"
        fill="none"
        stroke="#FFE2B8"
        strokeWidth="1.6"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M72 50a28 28 0 0 1 56 0z" fill="#FFCB80" stroke="none" />
        <path d="M100 13V4M81.5 18l-4.5-7.8M118.5 18l4.5-7.8M68 31.5l-7.8-4.5M132 31.5l7.8-4.5" />
      </svg>

      <div className="flex flex-col items-center px-4 pt-2 pb-[9cqw] text-center @3xl:pb-14" aria-hidden="true">
        <span
          lang="ar"
          dir="rtl"
          className="font-naskh text-[clamp(30px,13cqw,76px)] leading-[1.45] font-bold text-[#FFF6E6] [text-shadow:0_0_10px_rgb(255_205_130/0.75),0_0_34px_rgb(242_140_40/0.65)]"
        >
          رجال الفجر
        </span>
        <span
          lang="en"
          dir="ltr"
          className="text-[clamp(11px,3.6cqw,18px)] font-bold tracking-[0.24em] text-[#FFD9A3] uppercase [text-shadow:0_1px_6px_rgb(7_29_18/0.9)]"
        >
          Rijal Al-Fajr
        </span>
      </div>
    </div>
  );
}
