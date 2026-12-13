import { MenuItemDTO } from '../models/menu.model';

export interface GrupoMenu {
  nombre: string;
  items: MenuItemDTO[];
}

export function agruparPorCategoria(items: MenuItemDTO[]): GrupoMenu[] {
  const grupos = new Map<string, MenuItemDTO[]>();
  for (const item of items) {
    const grupo = grupos.get(item.categoria);
    if (grupo) grupo.push(item);
    else grupos.set(item.categoria, [item]);
  }
  return [...grupos].map(([nombre, lista]) => ({ nombre, items: lista }));
}

export function aplanarGrupos(grupos: GrupoMenu[]): MenuItemDTO[] {
  return grupos.flatMap(g => g.items.map(item => ({ ...item, categoria: g.nombre })));
}

export function mover<T>(lista: T[], indice: number, delta: number): T[] {
  const destino = indice + delta;
  if (destino < 0 || destino >= lista.length) return lista;
  const copia = [...lista];
  [copia[indice], copia[destino]] = [copia[destino], copia[indice]];
  return copia;
}

export function sinAcentos(texto: string): string {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}
