import Image from "next/image";
import Link from "next/link";
import { FadeImage } from "./FadeImage";

// Photo card with the name in huge bold red capitals across the
// bottom of the photo (HTML text, so it stays searchable and
// readable by screen readers, never baked into the image) and the
// small anngan.com logo in the top-left corner, like the old
// societies guide. A dark gradient keeps the name readable on any
// photo. When img is empty, a navy "Photo coming soon" block stands
// in, the same as the old societies list.
export function PhotoNameCard({
  href,
  img,
  alt,
  name,
  nameClass,
  badge,
  priority,
  children,
}: {
  href: string;
  img: string;
  alt: string;
  name: string;
  // Text size for the name, e.g. "text-5xl sm:text-6xl" for a city,
  // "text-2xl sm:text-3xl" for a long society name.
  nameClass: string;
  // Optional small pill shown top-right on the photo, e.g. SOLD OUT.
  badge?: React.ReactNode;
  priority?: boolean;
  // Optional body under the photo, e.g. price and facts for a
  // listing card. Society cards have no body.
  children?: React.ReactNode;
}) {
  return (
    <article className="card border border-slate-200 rounded-lg overflow-hidden bg-white shadow-[0_2px_14px_rgba(0,66,116,0.10)] flex flex-col h-full">
      <Link
        href={href}
        aria-label={name}
        className="relative block overflow-hidden ring-1 ring-inset ring-white/80"
      >
        {img ? (
          <FadeImage
            src={img}
            alt={alt}
            width={1200}
            height={800}
            className="w-full aspect-[3/2] object-cover"
            loading={priority ? "eager" : "lazy"}
            priority={priority}
            sizes="(max-width: 640px) 100vw, 50vw"
          />
        ) : (
          <span className="w-full aspect-[3/2] bg-navy flex flex-col items-center justify-center text-white px-4 text-center">
            <svg viewBox="0 0 64 40" width="48" height="30" aria-hidden="true" className="shrink-0">
              <path d="M4 38 V22 L32 4 L60 22 V38 H44 V26 H20 V38 Z" fill="none" stroke="#DDB78B" strokeWidth="3" strokeLinejoin="round" />
            </svg>
            <span className="text-xs text-white/70 mt-2">Photo coming soon. Call the office for details.</span>
          </span>
        )}
        <span className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/70 via-black/25 to-transparent" aria-hidden="true" />
        <span className="absolute top-3 left-3 bg-white/95 rounded-md px-1.5 py-1 shadow">
          <Image src="/img/logo.png" alt="anngan.com" width={1200} height={231} className="h-5 w-auto" />
        </span>
        {badge ? <span className="absolute top-3 right-3">{badge}</span> : null}
        <span
          className={"absolute inset-x-0 bottom-0 z-10 px-4 pb-3 sm:px-5 sm:pb-4 font-black uppercase tracking-wide text-anngan " + nameClass}
          style={{ textShadow: "0 2px 0 rgba(0,0,0,0.55), 0 6px 18px rgba(0,0,0,0.8)" }}
        >
          {name}
        </span>
      </Link>
      {children}
    </article>
  );
}
