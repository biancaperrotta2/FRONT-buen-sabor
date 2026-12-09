// Logo de El Buen Sabor: sello mostaza con la hamburguesa en carbón + nombre en Oswald.
// "tono" indica sobre qué fondo va: "oscuro" (encabezados negros) o "claro" (pantallas blancas).

type PropsSello = { className?: string };

export const SelloBuenSabor = ({ className = "h-10 w-10" }: PropsSello) => (
  <svg viewBox="0 0 64 64" className={className} role="img" aria-hidden="true">
    <circle cx="32" cy="32" r="31" fill="#f2b52c" />
    <circle cx="32" cy="32" r="27.5" fill="none" stroke="#1c1815" strokeWidth="1.5" />
    {/* Pan de arriba con sésamo */}
    <path d="M14 30.5c0-9.4 8-16 18-16s18 6.6 18 16c0 .8-.6 1.5-1.5 1.5h-33c-.9 0-1.5-.7-1.5-1.5Z" fill="#1c1815" />
    <ellipse cx="25" cy="22" rx="1.6" ry="0.9" fill="#f2b52c" transform="rotate(-20 25 22)" />
    <ellipse cx="32" cy="19.5" rx="1.6" ry="0.9" fill="#f2b52c" />
    <ellipse cx="39" cy="22" rx="1.6" ry="0.9" fill="#f2b52c" transform="rotate(20 39 22)" />
    <ellipse cx="28.5" cy="26.5" rx="1.6" ry="0.9" fill="#f2b52c" transform="rotate(-8 28.5 26.5)" />
    <ellipse cx="35.5" cy="26.5" rx="1.6" ry="0.9" fill="#f2b52c" transform="rotate(8 35.5 26.5)" />
    {/* Cheddar derretido */}
    <path d="M13 34h38l-4 3.2-3.6-2.2-4 3-4-3-3.4 3.4-3.6-3.4-4 3-4-3-3.4 2.4Z" fill="#1c1815" />
    {/* Medallón */}
    <rect x="13" y="39" width="38" height="5.5" rx="2.75" fill="#1c1815" />
    {/* Pan de abajo */}
    <path d="M14.5 47h35c0 3.3-2.7 5.5-6 5.5h-23c-3.3 0-6-2.2-6-5.5Z" fill="#1c1815" />
  </svg>
);

type PropsLogo = {
  tono?: "oscuro" | "claro";
  tamanio?: "sm" | "md" | "lg";
  conBajada?: boolean;
  className?: string;
};

const TAMANIOS = {
  sm: { sello: "h-8 w-8", nombre: "text-lg", bajada: "text-[0.6rem]" },
  md: { sello: "h-11 w-11", nombre: "text-2xl", bajada: "text-[0.65rem]" },
  lg: { sello: "h-16 w-16", nombre: "text-4xl", bajada: "text-xs" },
};

export const Logo = ({ tono = "oscuro", tamanio = "md", conBajada = true, className = "" }: PropsLogo) => {
  const t = TAMANIOS[tamanio];
  const colorNombre = tono === "oscuro" ? "text-white" : "text-carbon";
  const colorBajada = tono === "oscuro" ? "text-mostaza" : "text-amber-700";
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <SelloBuenSabor className={`${t.sello} shrink-0`} />
      <span className="flex flex-col leading-none">
        <span className={`font-display font-semibold uppercase tracking-wide whitespace-nowrap ${t.nombre} ${colorNombre}`}>
          El Buen Sabor
        </span>
        {conBajada && (
          <span className={`mt-1 whitespace-nowrap font-sans font-semibold uppercase tracking-[0.2em] ${t.bajada} ${colorBajada}`}>
            Hamburguesas · Godoy Cruz
          </span>
        )}
      </span>
    </span>
  );
};

export default Logo;
