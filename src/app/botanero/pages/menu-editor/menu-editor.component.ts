import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MenuService } from '../../../services/menu.service';
import { MenuItemDTO } from '../../../models/menu.model';

@Component({
  selector: 'app-menu-editor',
  imports: [FormsModule, RouterLink],
  templateUrl: './menu-editor.component.html',
  styleUrl: './menu-editor.component.css',
})
export class MenuEditorComponent implements OnInit {
  private readonly service = inject(MenuService);
  readonly id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));

  readonly items = signal<MenuItemDTO[]>([]);
  readonly cargando = signal(true);
  readonly guardando = signal(false);
  readonly error = signal('');
  readonly aviso = signal('');

  ngOnInit(): void {
    this.service.listarMio(this.id).subscribe({
      next: res => { this.items.set(res?.cuerpoDeRespuesta ?? []); this.cargando.set(false); },
      // Sin lista cargada no se permite guardar: el PUT reemplaza todo el menú.
      error: () => this.error.set('No se pudo cargar el menú. Recarga la página.'),
    });
  }

  agregar(): void {
    const categoria = this.items().at(-1)?.categoria ?? 'Botanas';
    this.items.update(items => [...items, { categoria, nombre: '', descripcion: null, precio: 0, disponible: true }]);
  }

  quitar(indice: number): void {
    this.items.update(items => items.filter((_, i) => i !== indice));
  }

  guardar(): void {
    this.guardando.set(true); this.aviso.set('');
    this.service.guardarMio(this.id, this.items()).subscribe({
      next: () => { this.guardando.set(false); this.aviso.set('Menú guardado.'); },
      error: err => { this.guardando.set(false); this.aviso.set(err.error?.mensaje ?? 'No se pudo guardar el menú.'); },
    });
  }
}
