export interface MenuItemDTO {
  categoria: string;
  nombre: string;
  descripcion: string | null;
  precio: number;
  disponible: boolean;
}

export interface MenuDisenoDTO {
  color: string;
  oscuro: boolean;
  portada: string | null;
  mensaje: string | null;
  whatsapp: string | null;
  pedidos: boolean;
}

export interface MenuDisenoEdicionDTO {
  diseno: MenuDisenoDTO;
  fotos: string[];
}

export interface MenuPublicoDTO {
  idEstablecimiento: number;
  nombre: string;
  whatsapp: string | null;
  items: MenuItemDTO[];
  diseno?: MenuDisenoDTO;
}
