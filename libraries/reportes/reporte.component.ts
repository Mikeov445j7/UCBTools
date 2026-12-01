import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'ucb-reporte',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reporte.component.html',
  styleUrls: ['./reporte.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReporteComponent implements OnChanges {
  @Input() datos: Record<string, unknown>[] = [];
  @Input() config: {
    visibles?: string[];
    filtros?: string[];
    buscador?: string | null;
    etiquetas?: Record<string, string>;
  }[] = [];
  @Output() readonly filaSeleccionada = new EventEmitter<Record<string, unknown>>();

  private static siguienteId = 0;
  readonly instancia = `ucb-reporte-${++ReporteComponent.siguienteId}`;
  columnas: string[] = [];
  filtros: string[] = [];
  buscador: string | null = null;
  opciones: Record<string, unknown[]> = {};
  seleccion: Record<string, unknown> = {};
  busqueda = '';
  filas: Record<string, unknown>[] = [];
  filaActiva: Record<string, unknown> | null = null;

  ngOnChanges(): void {
    const config = this.config[0] ?? {};
    const claves = [...new Set(this.datos.flatMap(fila => Object.keys(fila)))];
    const visibles = [...new Set(config.visibles ?? [])].filter(clave => claves.includes(clave));
    this.columnas = visibles.length ? visibles : claves;
    this.filtros = [...new Set(config.filtros ?? [])].filter(clave => claves.includes(clave));
    this.buscador = config.buscador && claves.includes(config.buscador) ? config.buscador : null;
    this.opciones = {};
    for (const clave of this.filtros) {
      this.opciones[clave] = [...new Set(this.datos.map(fila => fila[clave]))]
        .filter(valor => valor !== null && valor !== undefined && valor !== '')
        .sort((a, b) => this.valor(a).localeCompare(this.valor(b), 'es', { numeric: true }));
    }
    this.filaActiva = null;
    this.limpiarFiltros();
  }

  etiqueta(clave: string): string {
    const personalizada = this.config[0]?.etiquetas?.[clave];
    if (personalizada !== undefined) return personalizada;
    const texto = clave.replace(/([a-záéíóúñ])([A-Z])/g, '$1 $2')
      .replace(/([A-Z])([A-Z][a-z])/g, '$1 $2').replace(/[_-]+/g, ' ').trim().toLocaleLowerCase('es');
    return texto.charAt(0).toLocaleUpperCase('es') + texto.slice(1);
  }

  valor(valor: unknown): string {
    if (valor === null || valor === undefined || valor === '') return '—';
    if (typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(valor)) {
      const soloFecha = valor.length === 10;
      const fecha = new Date(soloFecha ? `${valor}T00:00:00Z` : valor);
      if (!Number.isNaN(fecha.getTime())) {
        if (soloFecha && fecha.toISOString().slice(0, 10) !== valor) return valor;
        return fecha.toLocaleDateString('es-BO', {
          year: 'numeric', month: 'short', day: '2-digit', ...(soloFecha ? { timeZone: 'UTC' } : {}),
        });
      }
    }
    return typeof valor === 'object' ? JSON.stringify(valor) : String(valor);
  }

  filtrar(): void {
    const busqueda = this.normalizar(this.busqueda.trim());
    this.filas = this.datos.filter(fila => {
      const coincide = !this.buscador || this.normalizar(this.valor(fila[this.buscador])).includes(busqueda);
      return coincide && this.filtros.every(clave =>
        this.seleccion[clave] === undefined || fila[clave] === this.seleccion[clave]);
    });
  }

  limpiarFiltros(): void {
    this.seleccion = {};
    this.busqueda = '';
    this.filtrar();
  }

  seleccionarFila(fila: Record<string, unknown>): void {
    this.filaActiva = fila;
    this.filaSeleccionada.emit(fila);
  }

  private normalizar(texto: string): string {
    return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
  }
}
