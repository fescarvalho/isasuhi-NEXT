"use client";

import { useState, useTransition } from "react";
import { ImageUpload } from "@/components/image-upload";
import { HeroPromoBanner } from "@/components/hero-promo-banner";
import { saveBannerSettings, type BannerSettingsData } from "@/app/actions";
import { Sparkles, Save, Loader2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export function AdminBannerManager({
  initialBanner,
}: {
  initialBanner: BannerSettingsData;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [bannerActive, setBannerActive] = useState(initialBanner.bannerActive);
  const [bannerImageUrl, setBannerImageUrl] = useState(initialBanner.bannerImageUrl);
  const [bannerBadge, setBannerBadge] = useState(initialBanner.bannerBadge);
  const [bannerTitle, setBannerTitle] = useState(initialBanner.bannerTitle);
  const [bannerSubtitle, setBannerSubtitle] = useState(initialBanner.bannerSubtitle);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    if (bannerActive && !bannerImageUrl.trim()) {
      toast.error("Envie uma imagem antes de ativar o banner.");
      return;
    }

    startTransition(async () => {
      const result = await saveBannerSettings({
        bannerActive,
        bannerImageUrl,
        bannerBadge,
        bannerTitle,
        bannerSubtitle,
      });

      if (result?.success) {
        toast.success(
          bannerActive && bannerImageUrl
            ? "Banner promocional atualizado e publicado no site!"
            : "Configurações do banner salvas!",
        );
        router.refresh();
      } else {
        toast.error(result?.error || "Erro ao salvar o banner.");
      }
    });
  };

  return (
    <section className="mt-8 bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-gray-200 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-gray-800 font-display flex items-center gap-2">
            <Sparkles size={20} className="text-sushi-red shrink-0" />
            Banner Promocional do Topo
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Fica em destaque logo abaixo da logo no site (ideal para artes promocionais, novidades e avisos especiais).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setBannerActive((prev) => !prev)}
          className={`self-start sm:self-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-black uppercase border transition-all cursor-pointer shrink-0 ${
            bannerActive
              ? "bg-green-100 text-green-700 border-green-200"
              : "bg-gray-100 text-gray-500 border-gray-200"
          }`}
        >
          {bannerActive ? <Eye size={14} /> : <EyeOff size={14} />}
          {bannerActive ? "Banner Ativo" : "Banner Oculto"}
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* UPLOAD DA IMAGEM */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-bold text-gray-700">
              Imagem do Banner
            </label>
            <span className="text-[11px] text-gray-400 font-medium">
              Recomendado: formato horizontal (ex: 16:8)
            </span>
          </div>
          <ImageUpload
            value={bannerImageUrl}
            onChange={(url) => {
              setBannerImageUrl(url);
              if (!bannerActive) setBannerActive(true);
            }}
            onRemove={() => {
              setBannerImageUrl("");
              setBannerActive(false);
            }}
          />
        </div>

        {/* TEXTOS OPCIONAIS */}
        <div className="space-y-3">
          <p className="text-xs text-gray-500 bg-amber-50/70 border border-amber-100 px-3.5 py-2.5 rounded-xl">
            💡 <strong>Dica:</strong> os textos abaixo são <strong>opcionais</strong>. Se a sua imagem já tiver texto pronto (ex.: arte do Canva), basta deixá-los em branco para a imagem aparecer limpa!
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">
                Etiqueta (opcional)
              </label>
              <input
                type="text"
                value={bannerBadge}
                onChange={(e) => setBannerBadge(e.target.value)}
                placeholder="Ex: Edição Especial • Promoção"
                className="w-full p-3 border border-gray-200 rounded-xl text-sm font-medium outline-none focus:border-sushi-red"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">
                Título (opcional)
              </label>
              <input
                type="text"
                value={bannerTitle}
                onChange={(e) => setBannerTitle(e.target.value)}
                placeholder="Ex: Combo Especial desta Sexta"
                className="w-full p-3 border border-gray-200 rounded-xl text-sm font-medium outline-none focus:border-sushi-red"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">
              Subtítulo (opcional)
            </label>
            <input
              type="text"
              value={bannerSubtitle}
              onChange={(e) => setBannerSubtitle(e.target.value)}
              placeholder="Ex: Peça já e garanta o seu para a entrega de sexta-feira!"
              className="w-full p-3 border border-gray-200 rounded-xl text-sm font-medium outline-none focus:border-sushi-red"
            />
          </div>
        </div>

        {/* PREVIEW AO VIVO */}
        {bannerImageUrl && (
          <div className="space-y-2 pt-2">
            <span className="block text-[11px] font-black text-gray-400 uppercase tracking-widest">
              Prévia no site {!bannerActive && "(oculto para clientes)"}
            </span>
            <div className={!bannerActive ? "opacity-50 grayscale" : ""}>
              <HeroPromoBanner
                isPreview
                banner={{
                  bannerActive: true,
                  bannerImageUrl,
                  bannerBadge,
                  bannerTitle,
                  bannerSubtitle,
                }}
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full sm:w-auto bg-sushi-red text-white font-bold px-6 py-3.5 rounded-xl hover:bg-red-700 transition flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 cursor-pointer"
        >
          {isPending ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          {isPending ? "Salvando..." : "Salvar Banner"}
        </button>
      </form>
    </section>
  );
}
