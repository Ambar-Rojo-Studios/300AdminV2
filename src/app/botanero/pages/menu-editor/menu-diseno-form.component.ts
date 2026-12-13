import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MenuService } from '../../../services/menu.service';
import { MenuDisenoDTO } from '../../../models/menu.model';

@Component({
  selector: 'app-menu-diseno-form',
  imports: [FormsModule],
  templateUrl: './menu-diseno-form.component.html',
  styleUrl: './menu-diseno-form.component.css',
})
export class MenuDisenoFormComponent implements OnInit {
  private readonly service = inject(MenuService);
  readonly id = input.required<number>();
  readonly guardado = output<void>();

  readonly colores = ['#d92d20', '#c2410c', '#a16207', '#15803d', '#0f766e', '#1d4ed8', '#7e22ce', '#be185d', '#1c1917'];
  readonly diseno = signal<MenuDisenoDTO | null>(null);
  readonly fotos = signal<string[]>([]);
  readonly guardando = signal(false);
  readonly aviso = signal('');

  ngOnInit(): void {
    this.service.disenoMio(this.id()).subscribe({
      next: res => {
        this.diseno.set(res.cuerpoDeRespuesta?.diseno ?? null);
        this.fotos.set(res.cuerpoDeRespuesta?.fotos ?? []);
      },
      error: () => this.aviso.set('No se pudo cargar la apariencia. Recarga la página.'),
    });
  }

  cambiar(cambios: Partial<MenuDisenoDTO>): void {
    this.diseno.update(d => d && { ...d, ...cambios });
    this.aviso.set('');
  }

  guardar(): void {
    this.guardando.set(true);
    this.service.guardarDiseno(this.id(), this.diseno()!).subscribe({
      next: () => { this.guardando.set(false); this.aviso.set('Apariencia guardada.'); this.guardado.emit(); },
      error: err => { this.guardando.set(false); this.aviso.set(err.error?.mensaje ?? 'No se pudo guardar.'); },
    });
  }
}
