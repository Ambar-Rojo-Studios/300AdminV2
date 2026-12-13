export function slug(texto: string | null | undefined): string {
  return (texto ?? '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** URL legible de la ficha: /lugar/6-la-chunka. El número manda; el texto es para buscadores. */
export function rutaLugar(lugar: { idEstablecimiento: number; fldNombre: string }): string {
  return `/lugar/${lugar.idEstablecimiento}-${slug(lugar.fldNombre)}`;
}
