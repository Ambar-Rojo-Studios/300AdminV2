import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponseBotanero } from '../models/botanero.model';
import { MenuDisenoDTO, MenuDisenoEdicionDTO, MenuItemDTO, MenuPublicoDTO } from '../models/menu.model';

@Injectable({ providedIn: 'root' })
export class MenuService {
  private readonly http = inject(HttpClient);

  obtenerPublico(id: number): Observable<ApiResponseBotanero<MenuPublicoDTO>> {
    return this.http.get<ApiResponseBotanero<MenuPublicoDTO>>(`/api/establecimientosPublic/${id}/menu`);
  }

  registrarEvento(id: number, tipo: 'MENU_VISTA' | 'WHATSAPP_CLIC'): void {
    this.http.post(`/api/establecimientosPublic/${id}/evento?tipo=${tipo}`, null)
      .subscribe({ error: () => undefined });
  }

  listarMio(id: number): Observable<ApiResponseBotanero<MenuItemDTO[]>> {
    return this.http.get<ApiResponseBotanero<MenuItemDTO[]>>(`/api/botanero/establecimientos/${id}/menu`);
  }

  disenoMio(id: number): Observable<ApiResponseBotanero<MenuDisenoEdicionDTO>> {
    return this.http.get<ApiResponseBotanero<MenuDisenoEdicionDTO>>(`/api/botanero/establecimientos/${id}/menu/diseno`);
  }

  guardarDiseno(id: number, diseno: MenuDisenoDTO): Observable<ApiResponseBotanero<MenuDisenoDTO>> {
    return this.http.put<ApiResponseBotanero<MenuDisenoDTO>>(`/api/botanero/establecimientos/${id}/menu/diseno`, diseno);
  }

  guardarMio(id: number, items: MenuItemDTO[]): Observable<ApiResponseBotanero<MenuItemDTO[]>> {
    return this.http.put<ApiResponseBotanero<MenuItemDTO[]>>(`/api/botanero/establecimientos/${id}/menu`, items);
  }
}
