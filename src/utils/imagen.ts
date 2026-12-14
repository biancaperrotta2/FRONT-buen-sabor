export const urlDeImagen = (imagen?: string | null): string | null => {
  if (!imagen) return null;
  if (/^https?:\/\//i.test(imagen)) return imagen;
  return `/assets/img/${imagen}`;
};
