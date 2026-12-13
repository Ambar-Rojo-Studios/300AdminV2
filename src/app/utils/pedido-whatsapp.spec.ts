import { enlaceWhatsapp, totalPedido } from './pedido-whatsapp';

describe('pedido por WhatsApp', () => {
  const lineas = [{ nombre: 'Cochito', precio: 80, cantidad: 2 }, { nombre: 'Pozol & cacao', precio: 25.5, cantidad: 1 }];

  it('suma el total', () => expect(totalPedido(lineas)).toBe(185.5));

  it('arma el enlace con el pedido codificado', () => {
    const url = enlaceWhatsapp('529611234567', 'La Casa', lineas, ' sin cebolla ');
    expect(url.startsWith('https://wa.me/529611234567?text=')).toBeTrue();
    const texto = decodeURIComponent(url.split('text=')[1]);
    expect(texto).toContain('2 x Cochito ($160.00)');
    expect(texto).toContain('Pozol & cacao');
    expect(texto).toContain('Total: $185.50');
    expect(texto).toContain('Nota: sin cebolla');
  });
});
