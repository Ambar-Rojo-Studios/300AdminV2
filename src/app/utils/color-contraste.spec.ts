import { textoSobre } from './color-contraste';

describe('textoSobre', () => {
  it('usa texto oscuro sobre fondos claros y blanco sobre oscuros', () => {
    expect(textoSobre('#ffd000')).toBe('#000000');
    expect(textoSobre('#7a0f0f')).toBe('#ffffff');
  });
});
