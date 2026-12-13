import { Component, DOCUMENT, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';
import { MenuService } from '../../../services/menu.service';
import { MenuItemDTO } from '../../../models/menu.model';
import { GrupoMenu, agruparPorCategoria, aplanarGrupos, mover } from '../../../utils/menu-grupos';
import { compartirEnlace } from '../../../utils/compartir';
import { MenuDisenoFormComponent } from './menu-diseno-form.component';

@Component({
  selector: 'app-menu-editor',
  imports: [FormsModule, RouterLink, MenuDisenoFormComponent],
  templateUrl: './menu-editor.component.html',
  styleUrl: './menu-editor.component.css',
})
export class MenuEditorComponent implements OnInit {
  private readonly service = inject(MenuService);
  private readonly route = inject(ActivatedRoute);
  private readonly document = inject(DOCUMENT);
  private readonly sanitizer = inject(DomSanitizer);
  readonly id = Number(this.route.snapshot.paramMap.get('id'));
  readonly volver: string | (string | number)[] =
    this.route.snapshot.data['volver'] ?? ['/mi-lugar/establecimiento', this.id];

  private readonly version = signal(0);
  // Seguro: la URL es una ruta propia armada solo con números.
  readonly vistaPrevia = computed(() =>
    this.sanitizer.bypassSecurityTrustResourceUrl(`/menu/${this.id}?preview=${this.version()}`));
  readonly avisoEnlace = signal('');

  readonly grupos = signal<GrupoMenu[]>([]);
  readonly cargando = signal(true);
  readonly guardando = signal(false);
  readonly error = signal('');
  readonly aviso = signal('');

  ngOnInit(): void {
    this.service.listarMio(this.id).subscribe({
      next: res => { this.grupos.set(agruparPorCategoria(res?.cuerpoDeRespuesta ?? [])); this.cargando.set(false); },
      // Sin lista cargada no se permite guardar: el PUT reemplaza todo el menú.
      error: () => this.error.set('No se pudo cargar el menú. Recarga la página.'),
    });
  }

  valido(): boolean {
    return this.grupos().every(g => g.nombre.trim()
      && g.items.every(i => i.nombre.trim() && i.precio !== null && i.precio >= 0));
  }

  agregarCategoria(): void {
    this.grupos.update(g => [...g, { nombre: 'Nueva categoría', items: [this.vacio()] }]);
  }

  agregar(grupo: GrupoMenu): void {
    grupo.items = [...grupo.items, this.vacio()];
    this.aviso.set('');
  }

  quitar(grupo: GrupoMenu, indice: number): void {
    grupo.items = grupo.items.filter((_, i) => i !== indice);
    if (!grupo.items.length) this.grupos.update(g => g.filter(otro => otro !== grupo));
  }

  moverCategoria(indice: number, delta: number): void {
    this.grupos.update(g => mover(g, indice, delta));
  }

  moverPlatillo(grupo: GrupoMenu, indice: number, delta: number): void {
    grupo.items = mover(grupo.items, indice, delta);
  }

  guardar(): void {
    this.guardando.set(true); this.aviso.set('');
    this.service.guardarMio(this.id, aplanarGrupos(this.grupos())).subscribe({
      next: () => { this.guardando.set(false); this.aviso.set('Menú guardado.'); this.refrescarVista(); },
      error: err => { this.guardando.set(false); this.aviso.set(err.error?.mensaje ?? 'No se pudo guardar el menú.'); },
    });
  }

  refrescarVista(): void {
    this.version.update(v => v + 1);
  }

  async compartir(): Promise<void> {
    const win = this.document.defaultView!;
    const url = new URL(`/menu/${this.id}`, win.location.origin).href;
    this.avisoEnlace.set(await compartirEnlace(win, 'Mi menú', url));
  }

  private vacio(): MenuItemDTO {
    return { categoria: '', nombre: '', descripcion: null, precio: 0, disponible: true };
  }
}
