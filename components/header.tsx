import Image from "next/image";

export function Header() {
  return (
    <header className="flex flex-col items-center pt-5 md:pt-8 pb-4 px-4 text-center">
      <div className="relative w-[240px] md:w-[400px] h-[140px] md:h-[220px] mb-1.5 max-w-full">
        <Image
          src="/logo-transparente.png"
          alt="Isa Sushi Logo"
          fill
          className="object-contain"
          priority
        />
      </div>

      <p className="text-gray-400 font-display italic text-base md:text-xl tracking-wide">
        O melhor da culinária japonesa oriental
      </p>

      <div className="mt-3 flex flex-col sm:flex-row items-center justify-center gap-2 max-w-xl">
        <div className="bg-amber-50 text-amber-800 text-xs font-semibold text-center py-2 px-4 rounded-lg border border-amber-200/60">
          ⚠️ Encomendas a semana toda! Entregas na <strong>SEXTA-FEIRA</strong>.
        </div>
        <div className="bg-red-50 text-red-700 text-[11px] font-semibold text-center py-2 px-3.5 rounded-lg border border-red-100">
          📍 Entregas apenas em Natividade-RJ
        </div>
      </div>
    </header>
  );
}
