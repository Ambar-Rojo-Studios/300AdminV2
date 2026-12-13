import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DOCUMENT } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SeoService } from '../../../services/seo.service';
import { MenuService } from '../../../services/menu.service';
import { MenuItemDTO, MenuPublicoDTO } from '../../../models/menu.model';
import { LineaPedido, enlaceWhatsapp, totalPedido } from '../../../utils/pedido-whatsapp';
import { compartirEnlace } from '../../../utils/compartir';
import { agruparPorCategoria, sinAcentos } from '../../../utils/menu-grupos';
import { textoSobre } from '../../../utils/color-contraste';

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
  private readonly seo = inject(SeoService);

  readonly menu = signal<MenuPublicoDTO | null>(null);
  readonly cargando = signal(true);
  readonly aviso = signal('');
  readonly nota = signal('');
  private readonly cantidades = signal(new Map<MenuItemDTO, number>());

  readonly busqueda = signal('');

  readonly color = computed(() => this.menu()?.diseno?.color ?? '#d92d20');
  readonly colorTexto = computed(() => textoSobre(this.color()));
  readonly categorias = computed(() => {
    const buscado = sinAcentos(this.busqueda().trim());
    const items = this.menu()?.items ?? [];
    return agruparPorCategoria(
      buscado ? items.filter(i => sinAcentos(`${i.nombre} ${i.categoria}`).includes(buscado)) : items);
  });
  readonly piezas = computed(() => this.lineas().reduce((total, l) => total + l.cantidad, 0));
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
        this.seo.aplicar({
          titulo: `Menú de ${menu.nombre}: platillos y precios | 300 Lugares`,
          descripcion: `Menú con precios de ${menu.nombre}: ${menu.items.slice(0, 6).map(i => i.nombre).join(', ')}.`,
          ruta: `/menu/${id}`,
          imagen: menu.diseno?.portada,
        });
        // La vista previa del panel no cuenta como visita.
        const esVistaPrevia = this.route.snapshot.queryParamMap.has('preview');
        if (this.document.defaultView?.navigator && !esVistaPrevia) this.service.registrarEvento(id, 'MENU_VISTA');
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

  irA(indice: number): void {
    this.document.getElementById(`categoria-${indice}`)?.scrollIntoView();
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
