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
        <div className="pt-50 absolute inset-0 bg-black/30 z-0">
          <div className="h-full relative z-10 flex flex-col gap-40">
            <Header></Header>
            <div className="flex flex-col gap-20">
              <div className="relative flex flex-col gap-4 text-white text-5xl text-center items-center justify-center font-semibold">
                <span>EL BUEN SABOR</span>
                <span>CASERO & DELICIOSO</span>
                <span className="absolute transform left-1/2 -translate-x-1/2 translate-y-10 bottom-0 bg-white h-0.5 w-20"></span>
              </div>
              <div className="flex justify-center text-white ">
                <span className="hover:scale-106 hover:font-semibold transition-all duration-300 ease-in-out">
                  Hamburguesas estilo gourmet caseras, pensadas para vos.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* SECCION PROMOS Y BEBIDAS */}
      <section className="h-90 flex">
        <div className="relative w-1/2 bg-fondo-promo bg-cover bg-no-repeat bg-center">
          <div className="absolute inset-0 bg-black/30 z-0">
            <div className="h-full relative z-10 flex justify-center items-center">
              <div className="flex flex-col items-center gap-6">
                <img
                  src="/assets/icon/iconoPromo.png"
                  alt="iconoPromos"
                  className="w-14 h-14"
                />
                <span className="text-white text-3xl font-bold">PROMOS</span>
                <Boton
                  textoBoton={"MAS"}
                  onClick={() => navigate("/menupage")}
                  estiloBoton={
                    "text-white font-semibold border-1 border-white py-2 px-18 text-lg hover:bg-black transition-all duration-300 ease-in-out tracking-wider"
                  }
                />
              </div>
            </div>
          </div>
        </div>
        <div className="relative w-1/2 bg-fondo-bebida bg-cover bg-no-repeat bg-center">
          <div className="absolute inset-0 bg-black/30 z-0">
            <div className="h-full relative z-10 flex justify-center items-center">
              <div className="flex flex-col items-center gap-5">
                <img
                  src="/assets/icon/iconoBebidas.png"
                  alt="iconoBebidas"
                  className="w-14 h-14"
                />
                <span className="text-white text-3xl font-bold">BEBIDAS</span>
                <Boton
                  textoBoton={"MAS"}
                  onClick={() => navigate("/menupage")}
                  estiloBoton={
                    "text-white font-semibold border-1 border-white py-2 px-18 text-lg hover:bg-black transition-all duration-300 ease-in-out tracking-wider"
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* SECCION COMO FUNCIONA */}
      <section id="como-funciona" className="scroll-mt-30 py-24 px-4 flex flex-col items-center gap-16">
        <div className="relative flex flex-col items-center text-[#666] text-4xl md:text-5xl font-semibold tracking-widest text-center">
          <span>¿CÓMO FUNCIONA?</span>
          <span className="absolute left-1/2 transform -translate-x-1/2 bottom-0 translate-y-6 bg-[#666] h-0.5 w-20 "></span>
        </div>
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 max-w-6xl w-full">
          {PASOS.map((p, i) => (
            <li key={p.titulo} className="flex flex-col items-center text-center gap-4">
              <div className="w-20 h-20 rounded-full bg-[#C68F4D]/15 flex items-center justify-center">
                <svg className="w-10 h-10 text-[#C68F4D]" fill="none" stroke="currentColor" strokeWidth={1.6} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d={ICONOS[p.icono]} />
                </svg>
              </div>
              <span className="text-sm font-semibold text-[#C68F4D] tracking-widest">PASO {i + 1}</span>
              <h3 className="text-xl font-bold text-black">{p.titulo}</h3>
              <p className="text-gray-700 max-w-64">{p.texto}</p>
            </li>
          ))}
        </ol>
        <Boton
          textoBoton={"VER EL MENÚ"}
          onClick={() => navigate("/menupage")}
          estiloBoton={
            "text-black font-semibold border-1 border-black py-2 px-18 text-lg hover:bg-black hover:text-white transition-all duration-300 ease-in-out tracking-wider"
          }
        />
      </section>
      {/* SECCION SOBRE NOSOTROS */}
      <section id="nosotros" className="h-480 scroll-mt-30">
        {/* PARTE SOBRE EL LOCAL */}
        <div className="h-120 flex justify-center">
          <div className="h-full lg:w-220 md:w-180 sm:w-160 flex flex-col justify-center items-center gap-18">
            <div className="relative flex flex-col items-center text-[#666] text-5xl font-semibold tracking-widest gap-4">
              <span>EL BUEN SABOR</span>
              <span>BURGER HAUS</span>
              <span className="absolute left-1/2 transform -translate-x-1/2 bottom-0 translate-y-8 bg-[#666] h-0.5 w-20 "></span>
            </div>
            <p className="text-center text-black font-medium hover:font-bold transition-all duration-300 ease-in-out">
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
        <div className="relative h-116 grid lg:grid-cols-5 md:grid-cols-3 sm:grid-cols-2 gap-20 place-items-center px-12">
          <div className="absolute inset-0 bg-black/40 z-0">
            <div className="h-full relative z-10 flex flex-col justify-center items-center gap-8">
              <div className="flex gap-2 items-center justify-center">
                <hr className="text-white h-0.5 w-10" />
                <span className="text-white text-smt font-semibold">
                  CONOCE NUESTRAS
                </span>
                <hr className="text-white h-0.5 w-10" />
              </div>
              <span className="text-white font-bold text-3xl tracking-widest">
                HAMBURGUESAS
              </span>
              <Boton
                textoBoton={"MENU"}
                onClick={() => navigate("/menupage")}
                estiloBoton={
                  "text-white font-semibold border-1 border-white py-2 px-18 text-lg hover:bg-black transition-all duration-300 ease-in-out tracking-wider"
                }
              />
            </div>
          </div>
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
        {/* PARTE SOBRE EL STAFF */}
        <div className="h-240 flex justify-center items-center flex-col gap-16">
          <div className="flex gap-2 items-center justify-center">
            <hr className="text-[#666] h-0.5 w-10" />
            <span className="text-[#666] text-smt font-semibold">
              CONOCENOS
            </span>
            <hr className="text-[#666] h-0.5 w-10" />
          </div>
          <div>
            <div className="relative flex flex-col items-center text-[#666] text-5xl font-semibold tracking-widest gap-4">
              <span>NUESTRO STAFF</span>
              <span className="absolute left-1/2 transform -translate-x-1/2 bottom-0 translate-y-6 bg-[#666] h-0.5 w-20 "></span>
            </div>
          </div>
          <div className="w-160 h-86 bg-fondo-staff bg-center bg-no-repeat bg-cover"></div>
          <div className="flex flex-col text-center w-200 gap-4">
            <p className="text-black font-medium hover:font-bold transition-all duration-300 ease-in-out">
              Nos especializamos en creación de productos gourmet, donde la
              prioridad esta puesta en la calidad como en la elección de los
              mejores productos frescos y naturales, sin agregado de
              conservantes ni colorantes. Nuestro chef desarrolló una receta de
              hamburguesas gourmet de estilo casero, llenas de sabor, pan de
              elaboración propia y salsas especiales.
            </p>
            <span className="text-black font-medium hover:font-bold transition-all duration-300 ease-in-out">
              En <b>EL BUEN SABOR</b> estamos en esos pequeños detalles,
              brindándote una cálida experiencia para que te sientas comiendo en
              casa.
            </span>
          </div>
        </div>
      </section>
      {/* SECCION DONDE ESTAMOS */}
      <section id="donde-estamos" className="scroll-mt-30 bg-zinc-100 py-24 px-4 flex flex-col items-center gap-14">
        <div className="relative flex flex-col items-center text-[#666] text-4xl md:text-5xl font-semibold tracking-widest text-center">
          <span>DÓNDE ESTAMOS</span>
          <span className="absolute left-1/2 transform -translate-x-1/2 bottom-0 translate-y-6 bg-[#666] h-0.5 w-20 "></span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-8 max-w-4xl w-full text-black">
          <div className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-[#C68F4D] tracking-widest">DIRECCIÓN</span>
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
            <span className="text-sm font-semibold text-[#C68F4D] tracking-widest">HORARIO</span>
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
            <span className="text-sm font-semibold text-[#C68F4D] tracking-widest">TELÉFONO</span>
            <a href={CONTACTO.telefonoHref} className="text-lg underline underline-offset-4 hover:text-[#C68F4D] w-fit">
              {CONTACTO.telefono}
            </a>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-[#C68F4D] tracking-widest">EMAIL</span>
            <a href={`mailto:${CONTACTO.email}`} className="text-lg underline underline-offset-4 hover:text-[#C68F4D] w-fit break-all">
              {CONTACTO.email}
            </a>
          </div>
          <div className="flex flex-col gap-2 md:col-span-2">
            <span className="text-sm font-semibold text-[#C68F4D] tracking-widest">REDES</span>
            <div className="flex flex-wrap gap-3">
              {CONTACTO.redes.map((r) => (
                <a
                  key={r.nombre}
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-zinc-900 text-white px-4 py-2 rounded-md hover:bg-black transition"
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
      <section className="h-30 flex justify-center items-center bg-gray-200">
        <div>
          <Boton
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            textoBoton={"IR ARRIBA"}
            estiloBoton={
              "text-black font-semibold border-1 border-black py-2 px-18 text-lg hover:bg-black hover:text-white transition-all duration-300 ease-in-out tracking-wider"
            }
          ></Boton>
        </div>
      </section>
      {/* SECCION INFERIOR FOOTER */}
      <Footer />
    </div>
  );
};

export default LandingPage;
