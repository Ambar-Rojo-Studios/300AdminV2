import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { environment } from '../../environments/environments';

export interface PaginaSeo {
  titulo: string;
  descripcion: string;
  ruta: string;
  imagen?: string | null;
  datos?: Record<string, unknown> | null;
}

/** Título, descripción, canónica, Open Graph y schema.org de cada página pública. */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  aplicar({ titulo, descripcion, ruta, imagen, datos }: PaginaSeo): void {
    const url = environment.siteUrl + ruta;
    const foto = imagen || `${environment.siteUrl}/assets/img/og.jpg`;
    const resumen = descripcion.replace(/\s+/g, ' ').trim().slice(0, 160);
    this.title.setTitle(titulo);
    this.meta.updateTag({ name: 'description', content: resumen });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    for (const [property, content] of Object.entries({
      'og:title': titulo, 'og:description': resumen, 'og:url': url, 'og:image': foto,
      'og:type': 'website', 'og:site_name': '300 Lugares', 'og:locale': 'es_MX',
    })) this.meta.updateTag({ property, content });
    this.canonica(url);
    this.datosEstructurados(datos);
  }

  private canonica(url: string): void {
    let link = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.rel = 'canonical';
      this.document.head.appendChild(link);
    }
    link.href = url;
  }

  private datosEstructurados(datos?: Record<string, unknown> | null): void {
    this.document.getElementById('ld-pagina')?.remove();
    if (!datos) return;
    const script = this.document.createElement('script');
    script.id = 'ld-pagina';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(datos).replace(/</g, '\\u003c');
    this.document.head.appendChild(script);
  }
}
