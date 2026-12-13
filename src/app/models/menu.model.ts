export interface MenuItemDTO {
  categoria: string;
  nombre: string;
  descripcion: string | null;
  precio: number;
  disponible: boolean;
}

export interface MenuPublicoDTO {
  idEstablecimiento: number;
  nombre: string;
  whatsapp: string | null;
  items: MenuItemDTO[];
}
