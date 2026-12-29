import Image from "next/image";
import { Sparkles } from "lucide-react";

export interface HeroPromoBannerData {
  bannerActive: boolean;
  bannerImageUrl: string;
  bannerBadge?: string;
  bannerTitle?: string;
  bannerSubtitle?: string;
}

interface HeroPromoBannerProps {
  banner: HeroPromoBannerData;
  isPreview?: boolean;
}

export function HeroPromoBanner({ banner, isPreview = false }: HeroPromoBannerProps) {
  if (!isPreview && (!banner.bannerActive || !banner.bannerImageUrl)) {
    return null;
  }

  if (!banner.bannerImageUrl) {
    return null;
  }

  const badge = banner.bannerBadge?.trim();
  const title = banner.bannerTitle?.trim();
  const subtitle = banner.bannerSubtitle?.trim();
  const hasBottomText = Boolean(title || subtitle);

  return (
    <section
      aria-label="Banner promocional"
      className={isPreview ? "w-full" : "w-full max-w-5xl mx-auto px-4 mb-5"}
    >
      <div className="group relative w-full overflow-hidden rounded-[22px] sm:rounded-[28px] bg-sushi-black border border-sushi-gold/30 shadow-[0_18px_40px_-18px_rgba(196,30,58,0.32)]">
        {/* Imagem principal responsiva */}
        <div className="relative w-full aspect-[16/8] sm:aspect-[21/8] overflow-hidden">
          <Image
            src={banner.bannerImageUrl}
            alt={title || "Destaque promocional Isa Sushi"}
            fill
            priority={!isPreview}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
            sizes="(max-width: 1024px) 100vw, 1024px"
          />

          {/* Linha dourada sutil no topo */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-sushi-gold/70 to-transparent" />

          {/* Badge flutuante opcional */}
          {badge && (
            <div className="absolute top-3 left-3 sm:top-5 sm:left-5 z-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sushi-red/90 backdrop-blur-md text-white text-[10px] sm:text-xs font-black uppercase tracking-widest shadow-lg border border-white/15">
                <Sparkles size={12} className="text-amber-200 shrink-0" />
                {badge}
              </span>
            </div>
          )}

          {/* Gradiente e textos editoriais opcionais */}
          {hasBottomText && (
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-7 bg-gradient-to-t from-black/85 via-black/45 to-transparent flex flex-col justify-end">
              {title && (
                <h2 className="text-white font-display font-bold text-lg sm:text-3xl leading-tight drop-shadow-sm">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="text-white/85 text-xs sm:text-sm font-medium mt-1 max-w-2xl leading-relaxed">
                  {subtitle}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
