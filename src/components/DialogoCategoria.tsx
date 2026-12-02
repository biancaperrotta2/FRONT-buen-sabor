import { useEffect, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { MdClose } from "react-icons/md";
import { mensajeDeError } from "../api/client";
import { NOMBRE_TIPO_CATEGORIA, type TipoCategoria } from "../classes/CategoriaClass";
import {
  actualizarCategoria,
  crearCategoria,
  eliminarCategoria,
  type CategoriaAdmin,
} from "../services/categoriaService";
import { subirImagen, TAMANIO_MAXIMO_IMAGEN_MB, TIPOS_IMAGEN_PERMITIDOS } from "../services/imagenService";

// Chip de subcategoría: id = ya guardada; sin id = nueva (se crea al guardar).
interface Chip {
  id?: number;
  nombre: string;
  original?: string;
}

const MAX_NOMBRE = 60;

// Diálogo "Añadir Categoría" / "Modificar Categoría" (historia #30, figuras 69 y 70): ícono,
// denominación, tipo, si es pública y subcategorías como chips (se escribe y Enter; la X de una
// subcategoría ya guardada pide confirmación y la elimina en el momento).
export const DialogoCategoria = ({
  categoria,
  onClose,
  onGuardado,
}: {
  categoria: CategoriaAdmin | null;
  onClose: () => void;
  // ok = true si se guardó todo; el mensaje va al snack bar de la página.
  onGuardado: (ok: boolean, mensaje?: string) => void;
}) => {
  const edicion = categoria !== null;
  const [denominacion, setDenominacion] = useState(categoria?.denominacion ?? "");
  const [tipo, setTipo] = useState<TipoCategoria>(categoria?.tipo ?? "PRODUCTO");
  const [publico, setPublico] = useState(categoria?.publico ?? true);
  const [imagenUrl, setImagenUrl] = useState<string | null>(categoria?.imagenUrl ?? null);
  const [archivo, setArchivo] = useState<File | null>(null);
  const [vistaPrevia, setVistaPrevia] = useState<string | null>(null);
  const [chips, setChips] = useState<Chip[]>(
    (categoria?.subcategorias ?? []).map((s) => ({ id: s.id, nombre: s.denominacion, original: s.denominacion }))
  );
  const [textoChip, setTextoChip] = useState("");
  const [editandoChip, setEditandoChip] = useState<number | null>(null);
  const [chipABorrar, setChipABorrar] = useState<Chip | null>(null);
  const [tocado, setTocado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorChip, setErrorChip] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  // Id de una categoría nueva ya creada en un intento anterior que falló a mitad de camino.
  const [idGuardado, setIdGuardado] = useState<number | null>(null);

  useEffect(() => {
    if (!archivo) return setVistaPrevia(null);
    const url = URL.createObjectURL(archivo);
    setVistaPrevia(url);
    return () => URL.revokeObjectURL(url);
  }, [archivo]);

  const errorDenominacion = !denominacion.trim()
    ? "La denominación es obligatoria"
    : denominacion.trim().length > MAX_NOMBRE
      ? `Máximo ${MAX_NOMBRE} caracteres`
      : null;
  const valido = !errorDenominacion && chips.every((c) => c.nombre.trim());

  const elegirIcono = (f: File | undefined) => {
    if (!f) return;
    if (!TIPOS_IMAGEN_PERMITIDOS.includes(f.type)) return setError("El ícono debe ser una imagen JPG, PNG o WEBP.");
    if (f.size > TAMANIO_MAXIMO_IMAGEN_MB * 1024 * 1024) return setError(`El ícono supera el máximo de ${TAMANIO_MAXIMO_IMAGEN_MB} MB.`);
    setError(null);
    setArchivo(f);
  };

  const yaExiste = (nombre: string, salvo?: number) =>
    chips.some((c, i) => i !== salvo && c.nombre.trim().toLowerCase() === nombre.trim().toLowerCase());

  const agregarChip = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const nombre = textoChip.trim();
    if (!nombre) return;
    if (nombre.length > MAX_NOMBRE) return setErrorChip(`Máximo ${MAX_NOMBRE} caracteres`);
    if (yaExiste(nombre)) return setErrorChip(`"${nombre}" ya está en la lista`);
    setErrorChip(null);
    setChips((c) => [...c, { nombre }]);
    setTextoChip("");
  };

  const renombrarChip = (i: number, nombre: string) => setChips((c) => c.map((chip, j) => (j === i ? { ...chip, nombre } : chip)));

  const terminarRenombre = (i: number) => {
    const chip = chips[i];
    if (!chip.nombre.trim() || yaExiste(chip.nombre, i)) {
      setErrorChip(!chip.nombre.trim() ? "La subcategoría no puede quedar vacía" : `"${chip.nombre.trim()}" ya está en la lista`);
      return;
    }
    setErrorChip(null);
    setEditandoChip(null);
  };

  const quitarChip = (chip: Chip) => {
    if (chip.id === undefined) {
      setChips((c) => c.filter((x) => x !== chip));
    } else {
      setChipABorrar(chip);
    }
  };

  // La X de una subcategoría ya guardada la elimina en el momento (criterio 3), con confirmación.
  const confirmarBorrarChip = async () => {
    if (!chipABorrar?.id) return;
    try {
      await eliminarCategoria(chipABorrar.id);
      setChips((c) => c.filter((x) => x.id !== chipABorrar.id));
      setErrorChip(null);
    } catch (e) {
      setErrorChip(mensajeDeError(e));
    } finally {
      setChipABorrar(null);
    }
  };

  const guardar = async () => {
    setTocado(true);
    if (!valido) return;
    setGuardando(true);
    setError(null);
    try {
      let icono = imagenUrl;
      if (archivo) {
        icono = await subirImagen(archivo);
        setImagenUrl(icono);
        setArchivo(null);
      }
      const datos = {
        denominacion: denominacion.trim(),
        idCategoriaPadre: null,
        tipo,
        // "Pública" solo tiene sentido en el catálogo; las demás quedan como estaban.
        publico: tipo === "PRODUCTO" ? publico : undefined,
        imagenUrl: icono,
      };
      const id = idGuardado ?? (edicion ? categoria.id : (await crearCategoria(datos)).id);
      if (edicion || idGuardado !== null) await actualizarCategoria(id, datos);
      setIdGuardado(id);
      // Cada chip se marca como guardado apenas se guarda: si algo falla, el reintento no lo duplica.
      const lista = [...chips];
      try {
        for (let i = 0; i < lista.length; i++) {
          const nombre = lista[i].nombre.trim();
          if (lista[i].id === undefined) {
            const creada = await crearCategoria({ denominacion: nombre, idCategoriaPadre: id });
            lista[i] = { id: creada.id, nombre, original: nombre };
          } else if (nombre !== lista[i].original) {
            await actualizarCategoria(lista[i].id!, { denominacion: nombre, idCategoriaPadre: id });
            lista[i] = { ...lista[i], original: nombre };
          }
        }
      } finally {
        setChips(lista);
      }
      onGuardado(true);
    } catch (e) {
      setError(mensajeDeError(e));
      onGuardado(false);
    } finally {
      setGuardando(false);
    }
  };

  const icono = vistaPrevia ?? imagenUrl;

  return createPortal(
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[9999] px-4 py-6">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-full flex flex-col text-black" role="dialog" aria-modal="true" aria-labelledby="titulo-categoria">
        <div className="flex items-center justify-between bg-gray-200 rounded-t-xl px-6 py-4">
          <h2 id="titulo-categoria" className="text-xl text-gray-700">
            {edicion ? "Modificar Categoría" : "Añadir Categoría"}
          </h2>
          <button onClick={onClose} aria-label="Cerrar" className="text-gray-600 hover:text-black">
            <MdClose className="text-2xl" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5 space-y-5 text-sm">
          {error && (
            <p role="alert" className="rounded-md bg-red-50 border border-red-300 text-red-700 px-3 py-2">
              No se pudo guardar la categoría: {error}
            </p>
          )}

          <section className="space-y-3">
            <h3 className="font-medium text-gray-700">Información básica</h3>
            <div className="flex items-start gap-4">
              <div className="flex flex-col items-center gap-1 shrink-0">
                <label className="cursor-pointer">
                  <span className="sr-only">{icono ? "Cambiar ícono" : "Agregar ícono"}</span>
                  <span className="w-16 h-16 rounded-full border-2 border-dashed border-gray-400 flex items-center justify-center overflow-hidden bg-gray-50 hover:bg-gray-100">
                    {icono ? <img src={icono} alt="" className="w-full h-full object-cover" /> : <span className="text-2xl text-gray-400">+</span>}
                  </span>
                  <input type="file" accept={TIPOS_IMAGEN_PERMITIDOS.join(",")} className="hidden" onChange={(e) => elegirIcono(e.target.files?.[0])} />
                </label>
                <span className="text-xs text-gray-500">{icono ? "Modificar" : "Agregar"}</span>
                {icono && (
                  <button
                    type="button"
                    onClick={() => {
                      setArchivo(null);
                      setImagenUrl(null);
                    }}
                    className="text-xs text-red-600 hover:underline"
                  >
                    Quitar
                  </button>
                )}
              </div>
              <div className="flex-1 space-y-3">
                <div>
                  <label htmlFor="cat-denominacion" className="text-xs text-gray-500">
                    Denominación *
                  </label>
                  <input
                    id="cat-denominacion"
                    value={denominacion}
                    onChange={(e) => setDenominacion(e.target.value)}
                    onBlur={() => setTocado(true)}
                    className={`w-full border-b py-1.5 focus:outline-none ${tocado && errorDenominacion ? "border-red-500" : "border-gray-300 focus:border-gray-500"}`}
                  />
                  {tocado && errorDenominacion && (
                    <p role="alert" className="text-xs text-red-600 mt-0.5">
                      {errorDenominacion}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="cat-tipo" className="text-xs text-gray-500">
                    Tipo *
                  </label>
                  <select
                    id="cat-tipo"
                    value={tipo}
                    onChange={(e) => setTipo(e.target.value as TipoCategoria)}
                    className="w-full border-b border-gray-300 py-1.5 bg-transparent focus:outline-none focus:border-gray-500"
                  >
                    {(Object.keys(NOMBRE_TIPO_CATEGORIA) as TipoCategoria[]).map((t) => (
                      <option key={t} value={t}>
                        {NOMBRE_TIPO_CATEGORIA[t]}
                      </option>
                    ))}
                  </select>
                  {edicion && tipo !== categoria.tipo && categoria.cantidadArticulos > 0 && (
                    <p className="text-xs text-amber-700 mt-0.5">
                      Tiene {categoria.cantidadArticulos} artículos: para cambiar el tipo hay que moverlos antes a otra categoría.
                    </p>
                  )}
                </div>
              </div>
            </div>
            {tipo === "PRODUCTO" ? (
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={publico} onChange={(e) => setPublico(e.target.checked)} className="w-4 h-4" />
                ¿Desea que la categoría sea pública?
                <span className="text-xs text-gray-500">(si no, no se muestra en el catálogo del cliente)</span>
              </label>
            ) : (
              <p className="text-xs text-gray-500">Las categorías de {NOMBRE_TIPO_CATEGORIA[tipo].toLowerCase()} no se muestran en el catálogo del cliente.</p>
            )}
          </section>

          <section className="space-y-2">
            <h3 className="font-medium text-gray-700">Subcategorías</h3>
            <label htmlFor="cat-chip" className="text-xs text-gray-500">
              Denominación (escribila y apretá Enter)
            </label>
            <input
              id="cat-chip"
              value={textoChip}
              onChange={(e) => setTextoChip(e.target.value)}
              onKeyDown={agregarChip}
              placeholder="Ej.: Con alcohol"
              className="w-full border-b border-gray-300 py-1.5 focus:outline-none focus:border-gray-500"
            />
            {errorChip && (
              <p role="alert" className="text-xs text-red-600">
                {errorChip}
              </p>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              {chips.length === 0 && <p className="text-xs text-gray-400">Sin subcategorías.</p>}
              {chips.map((chip, i) => (
                <span key={chip.id ?? `nuevo-${i}`} className="inline-flex items-center gap-1 bg-gray-200 rounded-full pl-3 pr-1 py-0.5">
                  {editandoChip === i ? (
                    <input
                      autoFocus
                      aria-label="Nuevo nombre de la subcategoría"
                      value={chip.nombre}
                      onChange={(e) => renombrarChip(i, e.target.value)}
                      onBlur={() => terminarRenombre(i)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          terminarRenombre(i);
                        }
                      }}
                      className="bg-white rounded px-1 w-32 text-sm"
                    />
                  ) : (
                    <button type="button" onClick={() => setEditandoChip(i)} title="Cambiar el nombre" className="text-sm">
                      {chip.nombre}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => quitarChip(chip)}
                    aria-label={`Quitar la subcategoría ${chip.nombre}`}
                    className="w-5 h-5 rounded-full bg-gray-500 text-white text-xs flex items-center justify-center hover:bg-gray-700"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            {chips.length > 0 && <p className="text-xs text-gray-400">Tocá un nombre para cambiarlo.</p>}
          </section>
        </div>

        <div className="flex justify-end gap-2 px-6 py-3 border-t">
          <button onClick={onClose} className="border border-gray-400 rounded-md px-4 py-1.5 text-sm hover:bg-gray-100">
            Cancelar
          </button>
          <button
            onClick={guardar}
            disabled={!valido || guardando}
            className="bg-gray-700 hover:bg-gray-800 text-white rounded-md px-4 py-1.5 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {guardando ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </div>

      {chipABorrar && (
        <div className="fixed inset-0 z-[10000] bg-black/40 flex items-center justify-center px-4" role="dialog" aria-modal="true" aria-labelledby="titulo-borrar-chip">
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full text-center">
            <h3 id="titulo-borrar-chip" className="font-semibold text-gray-800 mb-2">
              ¿Eliminar la subcategoría "{chipABorrar.nombre}"?
            </h3>
            <p className="text-sm text-gray-600 mb-4">Se elimina en el momento, aunque después canceles el formulario.</p>
            <div className="flex justify-center gap-3">
              <button onClick={() => setChipABorrar(null)} className="border border-gray-400 rounded-md px-4 py-1.5 text-sm hover:bg-gray-100">
                No
              </button>
              <button onClick={confirmarBorrarChip} className="bg-red-600 hover:bg-red-700 text-white rounded-md px-4 py-1.5 text-sm font-semibold">
                Sí
              </button>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.getElementById("modal-root")!
  );
};

export default DialogoCategoria;
