import { agruparPorCategoria, aplanarGrupos, mover, sinAcentos } from './menu-grupos';

const item = (categoria: string, nombre: string) =>
  ({ categoria, nombre, descripcion: null, precio: 1, disponible: true });

describe('menu-grupos', () => {
  it('agrupa, conserva el orden y aplana con el nombre nuevo de la categoría', () => {
    const grupos = agruparPorCategoria([item('A', '1'), item('B', '2'), item('A', '3')]);
    expect(grupos.map(g => g.nombre)).toEqual(['A', 'B']);
    grupos[0].nombre = 'Z';
    expect(aplanarGrupos(grupos).map(i => i.categoria + i.nombre)).toEqual(['Z1', 'Z3', 'B2']);
  });

  it('mueve sin salirse de la lista y busca sin acentos', () => {
    expect(mover([1, 2, 3], 0, 1)).toEqual([2, 1, 3]);
    expect(mover([1, 2, 3], 0, -1)).toEqual([1, 2, 3]);
    expect(sinAcentos('Camarón')).toBe('camaron');
  });
});
