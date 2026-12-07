/*
 * Formato de los textos que vienen de ACF (igual que inc/functions/text.php del tema).
 * Los campos guardan texto plano; acá se escapa y se convierte a HTML:
 *   Un Enter            → <br>
 *   Una línea en blanco → párrafo nuevo
 * Se muestran con set:html.
 */

const escapar = (t: string) =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');

// Texto con saltos de línea → HTML con <br>
export const lineas = (t = '') => escapar(t.trim()).replace(/\r?\n/g, '<br>');

// Texto con líneas en blanco → lista de párrafos (cada uno ya en HTML)
export const parrafos = (t = '') =>
  t.trim().split(/\r?\n\s*\r?\n/).map(lineas).filter(Boolean);

// Una opción por línea → lista
export const lista = (t = '') =>
  t.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
