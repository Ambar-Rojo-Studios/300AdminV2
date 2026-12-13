import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DOCUMENT } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { MenuService } from '../../../services/menu.service';
import { MenuItemDTO, MenuPublicoDTO } from '../../../models/menu.model';
import { LineaPedido, enlaceWhatsapp, totalPedido } from '../../../utils/pedido-whatsapp';
import { compartirEnlace } from '../../../utils/compartir';

@Component({
  selector: 'app-menu-publico',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css',
})
export class MenuComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly service = inject(MenuService);
  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);

  readonly menu = signal<MenuPublicoDTO | null>(null);
  readonly cargando = signal(true);
  readonly aviso = signal('');
  readonly nota = signal('');
  private readonly cantidades = signal(new Map<MenuItemDTO, number>());

  readonly categorias = computed(() => {
    const grupos = new Map<string, MenuItemDTO[]>();
    for (const item of this.menu()?.items ?? []) {
      grupos.set(item.categoria, [...(grupos.get(item.categoria) ?? []), item]);
    }
    return [...grupos].map(([nombre, items]) => ({ nombre, items }));
  });
  readonly lineas = computed<LineaPedido[]>(() =>
    [...this.cantidades()].map(([item, cantidad]) => ({ nombre: item.nombre, precio: item.precio, cantidad })));
  readonly total = computed(() => totalPedido(this.lineas()));
  readonly enlacePedido = computed(() => {
    const menu = this.menu();
    return menu?.whatsapp && this.lineas().length
      ? enlaceWhatsapp(menu.whatsapp, menu.nombre, this.lineas(), this.nota())
      : null;
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.service.obtenerPublico(id).subscribe({
      next: res => {
        const menu = res?.codigoEstatus === 1 ? res.cuerpoDeRespuesta : null;
        this.menu.set(menu);
        this.cargando.set(false);
        if (!menu) return;
        this.title.setTitle(`Menú de ${menu.nombre} — 300 Lugares`);
        if (this.document.defaultView?.navigator) this.service.registrarEvento(id, 'MENU_VISTA');
      },
      error: () => this.cargando.set(false),
    });
  }

  cantidad(item: MenuItemDTO): number {
    return this.cantidades().get(item) ?? 0;
  }

  cambiar(item: MenuItemDTO, delta: number): void {
    const cantidades = new Map(this.cantidades());
    const nueva = Math.min(99, this.cantidad(item) + delta);
    if (nueva > 0) cantidades.set(item, nueva);
    else cantidades.delete(item);
    this.cantidades.set(cantidades);
  }

  contarPedido(): void {
    this.service.registrarEvento(this.menu()!.idEstablecimiento, 'WHATSAPP_CLIC');
  }

  async compartir(): Promise<void> {
    const win = this.document.defaultView!;
    const menu = this.menu()!;
    const url = new URL(`/menu/${menu.idEstablecimiento}`, win.location.origin).href;
    this.aviso.set(await compartirEnlace(win, `Menú de ${menu.nombre}`, url));
  }
}
