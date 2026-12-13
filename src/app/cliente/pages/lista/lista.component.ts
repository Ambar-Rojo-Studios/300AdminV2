import { Component, OnInit, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of } from 'rxjs';
import { EstablecimientosPublicService } from '../../../services/establecimientos-public.service';
import { idEstablecimiento } from '../../../models/establecimiento.model';
import { compartirEnlace } from '../../../utils/compartir';

/** Lista compartida: los ids viajan en la URL (/lista?ids=1,2,3). */
@Component({
  selector: 'app-lista-compartida',
  imports: [RouterLink],
  template: `
    <main class="lista">
      <h1>Lista de lugares</h1>
      @if (cargando()) {
        <p role="status">Cargando…</p>
      } @else {
        <ul>
          @for (l of lugares(); track l.idEstablecimiento) {
            <li class="card">
              <h2><a [routerLink]="['/detalleEstablecimiento', l.idEstablecimiento]">{{ l.fldNombre }}</a></h2>
              <p>{{ l.fldDireccion }}</p>
              <a [routerLink]="['/menu', l.idEstablecimiento]">Ver menú</a>
            </li>
          } @empty {
            <li>Esta lista no tiene lugares.</li>
          }
        </ul>
        <button type="button" class="btn-secondary" (click)="compartir()">Compartir lista</button>
        <p role="status">{{ aviso() }}</p>
      }
    </main>`,
  styles: `.lista { max-width: 640px; margin: 0 auto; padding: 1rem; } ul { list-style: none; padding: 0; display: grid; gap: .75rem; } li { padding: 1rem; }`,
})
export class ListaComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly service = inject(EstablecimientosPublicService);
  private readonly document = inject(DOCUMENT);

  readonly lugares = signal<idEstablecimiento[]>([]);
  readonly cargando = signal(true);
  readonly aviso = signal('');

  ngOnInit(): void {
    const ids = [...new Set((this.route.snapshot.queryParamMap.get('ids') ?? '').split(',').map(Number))]
      .filter(id => Number.isInteger(id) && id > 0)
      .slice(0, 20);
    const peticiones = ids.map(id => this.service.obtenerEstablecimientoPorId(id).pipe(
      map(res => res?.cuerpoDeRespuesta ?? null),
      catchError(() => of(null)),
    ));
    (peticiones.length ? forkJoin(peticiones) : of([])).subscribe(lugares => {
      this.lugares.set(lugares.filter((l): l is idEstablecimiento => !!l));
      this.cargando.set(false);
    });
  }

  async compartir(): Promise<void> {
    const win = this.document.defaultView!;
    this.aviso.set(await compartirEnlace(win, 'Mi lista en 300 Lugares', win.location.href));
  }
}
