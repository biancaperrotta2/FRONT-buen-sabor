import { Boton } from "../components/Boton";
import { CardLanding } from "../components/CardLanding";
import { Footer } from "../components/Footer";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import { obtenerLocal, urlComoLlegar, type Local } from "../services/localService";
import { CONTACTO } from "../utils/secciones";

// Íconos de línea para los pasos de "¿Cómo funciona?".
const ICONOS: Record<string, string> = {
  elegi: "M3 3h2l.4 2M7 13h10l4-8H5.4M7 13 5.4 5M7 13l-2.3 2.3c-.6.6-.2 1.7.7 1.7H17m0 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm-8 2a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  entrega: "M13 16V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1m8-1a1 1 0 0 1-1 1H9m4-1V8a1 1 0 0 1 1-1h2.6a1 1 0 0 1 .7.3l3.4 3.4a1 1 0 0 1 .3.7V16a1 1 0 0 1-1 1h-1m-6-1a1 1 0 0 0 1 1h1M5 17a2 2 0 1 0 4 0m-4 0a2 2 0 1 1 4 0m6 0a2 2 0 1 0 4 0m-4 0a2 2 0 1 1 4 0",
  paga: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3Z",
  segui: "M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2m-6 9 2 2 4-4",
};

const PASOS = [
  { icono: "elegi", titulo: "Elegí", texto: "Recorré el catálogo y sumá al carrito tus hamburguesas, acompañamientos y bebidas." },
  { icono: "entrega", titulo: "Retiro o delivery", texto: "Retirá en el local con 10% de descuento o pedí que te lo llevemos a tu casa." },
  { icono: "paga", titulo: "Pagá", texto: "En efectivo, con Mercado Pago o con criptomonedas, como te quede más cómodo." },
  { icono: "segui", titulo: "Seguí tu pedido", texto: "En \"Mis órdenes\" ves en qué estado está tu pedido y descargás la factura." },
];

export const LandingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [local, setLocal] = useState<Local | null>(null);

  useEffect(() => {
    obtenerLocal().then(setLocal).catch(() => setLocal(null));
  }, []);

  // Al llegar desde otra página con "/#seccion" (header o footer), bajar hasta esa sección.
  useEffect(() => {
    const id = location.hash.slice(1);
    if (!id) return;
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 50);
    return () => clearTimeout(t);
  }, [location.hash]);

  return (
    <div className="w-full">
      {/* SECCION PRINCIPAL */}
      <section
        id="inicio"
        className="relative h-190 bg-fondo-principal bg-cover bg-center bg-no-repeat "
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-black/75 z-0">
          <Header></Header>
          <div className="h-full relative z-10 flex flex-col items-center justify-center text-center px-6 pt-16">
            <h1 className="titulo-cartel text-white text-6xl md:text-7xl lg:text-8xl">
              El Buen Sabor
              <span className="block text-mostaza">Casero &amp; delicioso</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg md:text-xl text-white/90">
              Hamburguesas estilo gourmet caseras, pensadas para vos.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <button type="button" onClick={() => navigate("/menupage")} className="inline-flex items-center justify-center bg-mostaza text-carbon font-semibold py-3.5 px-10 text-lg rounded-full hover:bg-amber-300 transition-colors">
                Ver el menú
              </button>
              <a href="#donde-estamos" className="inline-flex items-center justify-center text-white font-semibold border border-white/60 py-3.5 px-8 rounded-full hover:bg-white hover:text-carbon transition-colors">
                Dónde estamos
              </a>
            </div>
          </div>
        </div>
      </section>
      {/* SECCION PROMOS Y BEBIDAS */}
      <section className="h-90 flex">
        <div className="relative w-1/2 bg-fondo-promo bg-cover bg-no-repeat bg-center">
          <div className="absolute inset-0 bg-black/45 z-0">
            <div className="h-full relative z-10 flex justify-center items-center">
              <div className="flex flex-col items-center gap-6">
                <img
                  src="/assets/icon/iconoPromo.png"
                  alt="iconoPromos"
                  className="w-14 h-14"
                />
                <h2 className="titulo-cartel text-white text-4xl md:text-5xl">Promos</h2>
                <Boton
                  textoBoton={"Ver promos"}
                  onClick={() => navigate("/menupage")}
                  estiloBoton={"inline-flex items-center justify-center text-white font-semibold border border-white/60 py-2.5 px-8 rounded-full hover:bg-white hover:text-carbon transition-colors"}
                />
              </div>
            </div>
          </div>
        </div>
        <div className="relative w-1/2 bg-fondo-bebida bg-cover bg-no-repeat bg-center">
          <div className="absolute inset-0 bg-black/45 z-0">
            <div className="h-full relative z-10 flex justify-center items-center">
              <div className="flex flex-col items-center gap-5">
                <img
                  src="/assets/icon/iconoBebidas.png"
                  alt="iconoBebidas"
                  className="w-14 h-14"
                />
                <h2 className="titulo-cartel text-white text-4xl md:text-5xl">Bebidas</h2>
                <Boton
                  textoBoton={"Ver bebidas"}
                  onClick={() => navigate("/menupage")}
                  estiloBoton={"inline-flex items-center justify-center text-white font-semibold border border-white/60 py-2.5 px-8 rounded-full hover:bg-white hover:text-carbon transition-colors"}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* SECCION COMO FUNCIONA */}
      <section id="como-funciona" className="scroll-mt-24 bg-kraft py-24 px-4 flex flex-col items-center gap-14">
        <h2 className="titulo-cartel text-carbon text-4xl md:text-5xl text-center">¿Cómo funciona?</h2>
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 max-w-6xl w-full">
          {PASOS.map((p, i) => (
            <li key={p.titulo} className="flex flex-col items-center text-center gap-3">
              <div className="relative w-20 h-20 rounded-full bg-mostaza flex items-center justify-center">
                <svg className="w-9 h-9 text-carbon" fill="none" stroke="currentColor" strokeWidth={1.7} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d={ICONOS[p.icono]} />
                </svg>
                <span className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-carbon text-mostaza font-display font-semibold text-base leading-8 tabular-nums" aria-hidden="true">
                  {i + 1}
                </span>
              </div>
              <h3 className="mt-2 text-2xl text-carbon uppercase">{p.titulo}</h3>
              <p className="text-gray-700 max-w-64 leading-relaxed">{p.texto}</p>
            </li>
          ))}
        </ol>
        <Boton
          textoBoton={"Ver el menú"}
          onClick={() => navigate("/menupage")}
          estiloBoton={"inline-flex items-center justify-center bg-carbon text-white font-semibold py-3 px-8 rounded-full hover:bg-gray-800 transition-colors"}
        />
      </section>
      {/* SECCION SOBRE NOSOTROS */}
      <section id="nosotros" className="scroll-mt-24 bg-crema">
        {/* PARTE SOBRE EL LOCAL */}
        <div className="flex justify-center px-6 py-24">
          <div className="max-w-3xl flex flex-col items-center gap-8">
            <h2 className="titulo-cartel text-carbon text-5xl md:text-6xl text-center">
              El Buen Sabor
              <span className="block text-amber-700">Burger Haus</span>
            </h2>
            <p className="text-center text-lg leading-relaxed text-gray-800">
              Somos más que una hamburguesería, somos una experiencia
              gastronómica en Mendoza. En cada bocado, fusionamos ingredientes
              de calidad, creatividad y pasión por la comida. Creemos en los
              momentos compartidos, en las risas con amigos y en esa sensación
              de felicidad cuando pruebas algo increíble. Así que ven, rompé la
              rutina y mordé la diferencia. Bienvenido a tu nueva hamburguesería
              favorita.
            </p>
          </div>
        </div>
        {/* PARTE MENU HAMBURGUESAS */}
        <div className="bg-carbon px-6 py-20 flex flex-col items-center gap-12">
          <div className="flex flex-col items-center gap-6 text-center">
            <h2 className="titulo-cartel text-white text-4xl md:text-5xl">Nuestras hamburguesas</h2>
            <Boton
              textoBoton={"Ver el menú completo"}
              onClick={() => navigate("/menupage")}
              estiloBoton={"inline-flex items-center justify-center bg-mostaza text-carbon font-semibold py-3 px-8 rounded-full hover:bg-amber-300 transition-colors"}
            />
          </div>
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 max-w-7xl w-full">
          <CardLanding
            imagen={"hamburguesaInfo2"}
            info={"HAMBURGUESA DE CERDO, PARMESANO, GUACAMOLE"}
            titulo={"PORKTOR"}
          ></CardLanding>
          <CardLanding
            imagen={"hamburguesaInfo3"}
            info={"HAMBURGUESA DE CARNE, QUESO DE CABRA Y PANCETA"}
            titulo={"BROOKLYN"}
          ></CardLanding>
          <CardLanding
            imagen={"hamburguesaInfo4"}
            info={"HAMBURGUESA DE CORDERO, QUESO DE CABRA Y TOMATE CONFITADO"}
            titulo={"LAMB HAUS"}
          ></CardLanding>
          <CardLanding
            imagen={"hamburguesaInfo5"}
            info={"SANDWICH DE CHORIZO ALEMÁN"}
            titulo={"TASTY SCHWASTAIGER"}
          ></CardLanding>
          <CardLanding
            imagen={"hamburguesaInfo6"}
            info={"HAMBURGUESA VEGETARIANA DE QUINOA, QUESO DAMBO Y MORRONES"}
            titulo={"VEGGIE BURGER"}
          ></CardLanding>
          </div>
        </div>
        {/* PARTE SOBRE EL STAFF */}
        <div className="px-6 py-24 grid gap-12 lg:grid-cols-2 items-center max-w-6xl mx-auto">
          <div className="aspect-[16/10] w-full rounded-xl bg-fondo-staff bg-center bg-no-repeat bg-cover shadow-[0_18px_40px_-20px_rgba(28,24,21,0.55)]"></div>
          <div className="flex flex-col gap-5">
            <h2 className="titulo-cartel text-carbon text-4xl md:text-5xl">Nuestro staff</h2>
            <p className="text-lg leading-relaxed text-gray-800">
              Nos especializamos en creación de productos gourmet, donde la
              prioridad esta puesta en la calidad como en la elección de los
              mejores productos frescos y naturales, sin agregado de
              conservantes ni colorantes. Nuestro chef desarrolló una receta de
              hamburguesas gourmet de estilo casero, llenas de sabor, pan de
              elaboración propia y salsas especiales.
            </p>
            <p className="text-lg leading-relaxed text-gray-800">
              En <b>EL BUEN SABOR</b> estamos en esos pequeños detalles,
              brindándote una cálida experiencia para que te sientas comiendo en
              casa.
            </p>
          </div>
        </div>
      </section>
      {/* SECCION DONDE ESTAMOS */}
      <section id="donde-estamos" className="scroll-mt-24 bg-kraft py-24 px-4 flex flex-col items-center gap-12">
        <h2 className="titulo-cartel text-carbon text-4xl md:text-5xl text-center">Dónde estamos</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-8 max-w-4xl w-full text-black">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-amber-700 uppercase tracking-[0.18em]">DIRECCIÓN</span>
            <span className="text-lg">{local?.direccion ?? "Panamericana 1321, Godoy Cruz"}, Mendoza</span>
            <a
              href={urlComoLlegar(`${local?.direccion ?? "Panamericana 1321, Godoy Cruz"}, Mendoza`)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm underline underline-offset-4 text-gray-700 hover:text-black w-fit"
            >
              ¿Cómo llegar?
            </a>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-amber-700 uppercase tracking-[0.18em]">HORARIO</span>
            <span className="text-lg">
              Todos los días de {local?.horarioApertura.slice(0, 5) ?? "18:00"} a {local?.horarioCierre.slice(0, 5) ?? "00:00"} hs
            </span>
            {local && (
              <span className={`text-sm font-medium ${local.abiertoAhora ? "text-green-700" : "text-red-700"}`}>
                {local.abiertoAhora ? "Abierto ahora" : "Cerrado ahora"}
              </span>
            )}
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-amber-700 uppercase tracking-[0.18em]">TELÉFONO</span>
            <a href={CONTACTO.telefonoHref} className="text-lg underline underline-offset-4 hover:text-amber-700 w-fit">
              {CONTACTO.telefono}
            </a>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-amber-700 uppercase tracking-[0.18em]">EMAIL</span>
            <a href={`mailto:${CONTACTO.email}`} className="text-lg underline underline-offset-4 hover:text-amber-700 w-fit break-all">
              {CONTACTO.email}
            </a>
          </div>
          <div className="flex flex-col gap-2 md:col-span-2">
            <span className="text-xs font-semibold text-amber-700 uppercase tracking-[0.18em]">REDES</span>
            <div className="flex flex-wrap gap-3">
              {CONTACTO.redes.map((r) => (
                <a
                  key={r.nombre}
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-carbon text-white px-4 py-2 rounded-full hover:bg-gray-800 transition-colors"
                >
                  <img src={r.icono} alt="" className="w-5 h-5" />
                  {r.nombre}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
      {/* SECCION PARA VOLVER ARRIBA */}
      <section className="py-10 flex justify-center items-center bg-crema border-t border-gray-200">
        <div>
          <Boton
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            textoBoton={"Volver arriba"}
            estiloBoton={"inline-flex items-center justify-center text-carbon font-semibold border border-carbon/40 py-2.5 px-8 rounded-full hover:bg-carbon hover:text-white transition-colors"}
          ></Boton>
        </div>
      </section>
      {/* SECCION INFERIOR FOOTER */}
      <Footer />
    </div>
  );
};

export default LandingPage;
