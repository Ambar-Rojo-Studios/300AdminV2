import { Component, OnInit, RESPONSE_INIT, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DestroyRef } from '@angular/core';
import { CardEstablecimientoComponent } from '../../components/card-establecimiento/card-establecimiento.component';
import { Catalogo, CatalogoService, Categoria } from '../../../services/catalogo.service';
import { SeoService } from '../../../services/seo.service';
import { environment } from '../../../../environments/environments';
import { rutaLugar } from '../../../utils/slug';

@Component({
  selector: 'app-categoria',
  imports: [RouterLink, CardEstablecimientoComponent],
  templateUrl: './categoria.component.html',
  styleUrl: './categoria.component.css',
})
export class CategoriaComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly catalogo = inject(CatalogoService);
  private readonly seo = inject(SeoService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly respuesta = inject(RESPONSE_INIT, { optional: true });

  readonly categoria = signal<Categoria | null>(null);
  readonly otras = signal<Categoria[]>([]);
  readonly cargando = signal(true);

  async ngOnInit(): Promise<void> {
    let datos: Catalogo = { lugares: [], categorias: [] };
    try {
      datos = await this.catalogo.cargar();
    } catch (e) {
      console.error('[Categoria] no se pudo cargar:', e);
    }
    this.cargando.set(false);
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => this.mostrar(datos, params.get('categoria')));
  }

  private mostrar(datos: Catalogo, slugActual: string | null): void {
    const actual = datos.categorias.find((c) => c.slug === slugActual) ?? null;
    this.categoria.set(actual);
    this.otras.set(datos.categorias.filter((c) => c !== actual));
    if (!actual) {
      if (this.respuesta) this.respuesta.status = 404;
      return;
    }
    this.seo.aplicar({
      titulo: `${actual.nombre} en Tuxtla Gutiérrez: ${actual.lugares.length} lugares | 300 Lugares`,
      descripcion: `${actual.nombre} en Tuxtla Gutiérrez: ${actual.lugares.slice(0, 5).map((l) => l.fldNombre).join(', ')} y más. Menús, horarios y ubicación.`,
      ruta: `/lugares/${actual.slug}`,
      imagen: actual.lugares.find((l) => l.fldImgRefs)?.fldImgRefs,
      datos: {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: `${actual.nombre} en Tuxtla Gutiérrez`,
        itemListElement: actual.lugares.map((l, i) => ({
          '@type': 'ListItem', position: i + 1, name: l.fldNombre, url: environment.siteUrl + rutaLugar(l),
        })),
      },
    });
  }
}
