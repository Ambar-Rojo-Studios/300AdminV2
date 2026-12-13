/** Comparte con el menú nativo; si no existe, copia el enlace. Devuelve el aviso a mostrar. */
export async function compartirEnlace(win: Window, titulo: string, url: string): Promise<string> {
  try {
    if (win.navigator.share) {
      await win.navigator.share({ title: titulo, url });
      return '';
    }
    await win.navigator.clipboard.writeText(url);
    return 'Enlace copiado.';
  } catch (err) {
    return err instanceof Error && err.name === 'AbortError' ? '' : `Copia este enlace: ${url}`;
  }
}
