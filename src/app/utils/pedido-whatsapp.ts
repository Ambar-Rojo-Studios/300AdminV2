export interface LineaPedido {
  nombre: string;
  precio: number;
  cantidad: number;
}

export function totalPedido(lineas: LineaPedido[]): number {
  return lineas.reduce((total, l) => total + l.precio * l.cantidad, 0);
}

export function enlaceWhatsapp(numero: string, lugar: string, lineas: LineaPedido[], nota = ''): string {
  const detalle = lineas.map(l => `• ${l.cantidad} x ${l.nombre} ($${(l.precio * l.cantidad).toFixed(2)})`);
  const texto = [
    `Hola ${lugar}, quiero pedir:`,
    ...detalle,
    `Total: $${totalPedido(lineas).toFixed(2)}`,
    ...(nota.trim() ? [`Nota: ${nota.trim()}`] : []),
    '(Pedido hecho desde 300 Lugares)',
  ].join('\n');
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}
