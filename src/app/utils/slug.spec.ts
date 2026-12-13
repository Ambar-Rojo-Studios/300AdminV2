import { rutaLugar, slug } from './slug';

describe('slug', () => {
  it('quita acentos y símbolos', () => {
    expect(slug(' Cafés & Botaneros ')).toBe('cafes-botaneros');
  });

  it('arma una ruta de la que se puede leer el id', () => {
    const ruta = rutaLugar({ idEstablecimiento: 6, fldNombre: 'La Chunka' });
    expect(ruta).toBe('/lugar/6-la-chunka');
    expect(Number.parseInt(ruta.split('/')[2], 10)).toBe(6);
  });
});
