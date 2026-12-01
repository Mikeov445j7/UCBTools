import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ConfigReporte, RegistroReporte, ReporteDatosService } from '../../../libraries/reportes';

@Injectable({
  providedIn: 'root',
})
export class ReporteService {
  private readonly reportes: ConfigReporte[] = [
    {
      id: 'nominaciones',
      titulo: 'Nominaciones de Título',
      endpoint: 'https://titulaciones.ucb.edu.bo/ApiTitulacionOficial/api/Nominaciones/GetAllNominacionesTitulo',
      visibles: ['descripcion', 'provisionNacional', 'idSede', 'sexo', 'fechaRegistro'],
      filtros: ['sexo', 'idSede', 'descripcion'],
      buscador: 'descripcion',
    },
  ];

  constructor(private readonly reporteDatosService: ReporteDatosService) {}

  obtenerConfiguracion(id: string): ConfigReporte {
    const config = this.reportes.find((reporte) => reporte.id === id);
    if (!config) {
      throw new Error(`El reporte ${id} no está registrado.`);
    }
    return config;
  }

  obtenerDatos(config: ConfigReporte): Observable<RegistroReporte[]> {
    return this.reporteDatosService.obtenerDatos(config.endpoint);
  }

  describirError(error: unknown): string {
    return this.reporteDatosService.describirError(error);
  }
}


import { of } from 'rxjs';

import { ConfigReporte as ConfigReporteDemo } from '../../../libraries/reportes/reporte.model';
import { FORMATEADORES_INSTITUCIONALES, ReporteService as RegistroReportesService } from '../../../libraries/reportes';

// Cada objeto define desde código una tabla reutilizable para la aplicación.
export const REPORTES: ConfigReporteDemo[] = [
  {
    id: 'reporte-demo',
    titulo: 'Nominaciones de título',
    endpoint: 'https://titulaciones.ucb.edu.bo/ApiTitulacionOficial/api/Nominaciones/GetAllNominacionesTitulo',
    visibles: ['provisionNacional', 'idSubdepto', 'idSede', 'sexo', 'fechaRegistro'],
    filtros: ['idSede', 'sexo'],
    buscador: 'provisionNacional',
    mensajeVacio: 'No existen nominaciones disponibles.',
    etiquetas: { idSubdepto: 'ID Subdepartamento', idSede: 'ID Sede' },
    formateadores: { sexo: FORMATEADORES_INSTITUCIONALES['sexo'] },
  },
  {
    id: 'reporte-carreras',
    titulo: 'Carreras',
    fuente: of([
      { nombreCarrera: 'Ingeniería de Sistemas', facultad: 'Ingeniería', regional: 'La Paz' },
      { nombreCarrera: 'Derecho', facultad: 'Ciencias Sociales', regional: 'Cochabamba' },
    ]),
    filtros: ['regional'],
    buscador: 'nombreCarrera',
  },
];

@Injectable({ providedIn: 'root' })
export class ReportesDemoService {
  constructor(private readonly reportes: RegistroReportesService) {}

  registrar(): void { this.reportes.registrarVarios(REPORTES); }
}
