import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { catchError, firstValueFrom, map, of } from 'rxjs';
import { EstablecimientoListDTO } from '../models/establecimiento.model';
import { cargarListadoCompleto } from '../utils/cargar-listado-completo';
import { slug } from '../utils/slug';
import { EstablecimientosPublicService } from './establecimientos-public.service';

export interface Categoria {
  nombre: string;
  slug: string;
  lugares: EstablecimientoListDTO[];
}

export interface Catalogo {
  lugares: EstablecimientoListDTO[];
  categorias: Categoria[];
}

@Injectable({ providedIn: 'root' })
export class CatalogoService {
  private readonly http = inject(HttpClient);
  private readonly publicos = inject(EstablecimientosPublicService);

  async cargar(): Promise<Catalogo> {
    const [lugares, tipos] = await Promise.all([
      cargarListadoCompleto((pagina, tamano) => this.publicos.obtenerEstablecimientosPublicos(pagina, tamano)),
      firstValueFrom(this.http
        .get<{ cuerpoDeRespuesta: Array<{ id: number; nombre: string }> }>('/api/establecimientosPublic/tipos')
        .pipe(map((res) => res.cuerpoDeRespuesta), catchError(() => of([])))),
    ]);
    const categorias = tipos
      .map((tipo) => ({
        nombre: tipo.nombre,
        slug: slug(tipo.nombre),
        lugares: lugares.filter((l) => Number(l.fkIdTipoEstablecimiento) === tipo.id),
      }))
      .filter((categoria) => categoria.lugares.length)
      .sort((a, b) => b.lugares.length - a.lugares.length);
    return { lugares, categorias };
  }
}
