import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { CardEstablecimientoComponent } from '../../components/card-establecimiento/card-establecimiento.component';
import { FiltroBusquedaComponent } from '../../components/filtro-busqueda/filtro-busqueda.component';
import { MapaEstablecimientoComponent, EstablecimientoMarker } from '../../../shared/components/mapa-establecimiento';
import { Catalogo, CatalogoService } from '../../../services/catalogo.service';
import { SeoService } from '../../../services/seo.service';
import { EstablecimientoListDTO } from '../../../models/establecimiento.model';
import { environment } from '../../../../environments/environments';
import { rutaLugar } from '../../../utils/slug';

@Component({
  selector: 'app-inicio',
  imports: [RouterLink, CardEstablecimientoComponent, FiltroBusquedaComponent, MapaEstablecimientoComponent],
  templateUrl: './inicio.component.html',
  styleUrl: './inicio.component.css',
})
export class InicioComponent implements OnInit {
  private readonly catalogo = inject(CatalogoService);
  private readonly seo = inject(SeoService);
  private readonly router = inject(Router);

  private readonly datos = signal<Catalogo>({ lugares: [], categorias: [] });
  readonly cargando = signal(true);
  readonly error = signal(false);

  readonly lugares = computed(() => this.datos().lugares);
  readonly categorias = computed(() => this.datos().categorias);
  private readonly conFoto = computed(() => this.lugares().filter((l) => l.fldImgRefs));
  readonly destacados = computed(() => this.conFoto().slice(0, 9));
  /** Dos columnas de fotos del encabezado; cada una se repite para que el giro no tenga cortes. */
  readonly columnas = computed(() => {
    const fotos = this.conFoto().slice(0, 12);
    return [fotos.filter((_, i) => i % 2 === 0), fotos.filter((_, i) => i % 2 === 1)].map((c) => [...c, ...c]);
  });
  readonly markers = computed<EstablecimientoMarker[]>(() => this.lugares().flatMap((l) => {
    const lat = parseFloat(l.fldCoordLatitud ?? '');
    const lng = parseFloat(l.fldCoordLongitud ?? '');
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return [];
    return [{ id: l.idEstablecimiento, nombre: l.fldNombre, lat, lng,
      imagen: l.fldImgRefs ?? undefined, direccion: l.fldDireccion ?? undefined }];
  }));

  async ngOnInit(): Promise<void> {
    this.seo.aplicar({
      titulo: 'Botaneros, restaurantes y bares en Tuxtla Gutiérrez | 300 Lugares',
      descripcion: 'Descubre dónde comer y beber en Tuxtla Gutiérrez: botaneros, restaurantes y bares con menú, precios, horario y mapa.',
      ruta: '/',
      datos: { '@context': 'https://schema.org', '@type': 'WebSite', name: '300 Lugares', url: environment.siteUrl },
    });
    this.cargando.set(true);
    this.error.set(false);
    try {
      this.datos.set(await this.catalogo.cargar());
    } catch (e) {
      console.error('[Inicio] error cargando lugares:', e);
      this.error.set(true);
    } finally {
      this.cargando.set(false);
    }
  }

  foto(lugares: EstablecimientoListDTO[]): string | null {
    return lugares.find((l) => l.fldImgRefs)?.fldImgRefs ?? null;
  }

  irAlLugar(id: number, nombre: string): void {
    this.router.navigateByUrl(rutaLugar({ idEstablecimiento: id, fldNombre: nombre }));
  }
}
