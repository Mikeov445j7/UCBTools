import { ChangeDetectorRef, Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Subscription } from 'rxjs';

import { NominacionesService } from '../../../../libraries/crud-nominaciones';
import { Sede } from '../../../../libraries/selector-sede';
import { CatalogoService } from '../../services/catalogo.service';

@Component({
  selector: 'app-pruebas-octavio',
  templateUrl: './pruebas-octavio.component.html',
  styleUrls: ['./pruebas-octavio.component.scss'],
})
export class PruebasOctavioComponent implements OnInit, OnDestroy {
  arrayConfig = [
    {
      visibles: ['provisionNacional', 'idSubdepto', 'idSede', 'sexo', 'fechaRegistro'],
      filtros: ['sexo'],
      buscador: 'provisionNacional',
      etiquetas: { idSubdepto: 'ID Subdepartamento', idSede: 'Sede' },
    },
  ];
  sedes: Sede[] = [];
  sedeSeleccionada: Sede | null = null;
  nominaciones: Record<string, unknown>[] = [];
  filas: Record<string, unknown>[] = [];
  filaSeleccionada: Record<string, unknown> | null = null;
  cargandoSedes = false;
  cargando = false;
  errorSedes: string | null = null;
  error: string | null = null;
  private sedesSub?: Subscription;
  private nominacionesSub?: Subscription;
  @ViewChild('detalle', { static: true }) private detalle!: ElementRef<HTMLElement>;
  private filaAncla: HTMLTableRowElement | null = null;
  private readonly alDesplazar = () => this.posicionarDetalle();

  constructor(
    private readonly catalogoService: CatalogoService,
    private readonly nominacionesService: NominacionesService,
    private readonly elemento: ElementRef<HTMLElement>,
    private readonly cambios: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    document.addEventListener('scroll', this.alDesplazar, true);
    this.cargarSedes();
    this.cargarNominaciones();
  }

  ngOnDestroy(): void {
    document.removeEventListener('scroll', this.alDesplazar, true);
    this.sedesSub?.unsubscribe();
    this.nominacionesSub?.unsubscribe();
  }

  cargarSedes(): void {
    this.sedesSub?.unsubscribe();
    this.cargandoSedes = true;
    this.errorSedes = null;
    this.manejarCambioSede(null);
    this.sedesSub = this.catalogoService.obtenerSedes().subscribe({
      next: sedes => {
        this.sedes = sedes;
        this.cargandoSedes = false;
        const laPaz = sedes.find(sede => sede.nombre.toLocaleLowerCase('es').includes('la paz'));
        this.manejarCambioSede(laPaz ?? sedes[0] ?? null);
      },
      error: () => {
        this.sedes = [];
        this.cargandoSedes = false;
        this.errorSedes = 'No se pudieron cargar las sedes.';
      },
    });
  }

  cargarNominaciones(): void {
    this.nominacionesSub?.unsubscribe();
    this.cargando = true;
    this.error = null;
    this.nominaciones = [];
    this.filas = [];
    this.cerrarDetalle();
    this.nominacionesSub = this.nominacionesService.getAllNominaciones().subscribe({
      next: datos => {
        this.cargando = false;
        if (!Array.isArray(datos) || !datos.every(fila => fila !== null && typeof fila === 'object' && !Array.isArray(fila))) {
          this.error = 'La respuesta de nominaciones no tiene el formato esperado.';
          return;
        }
        this.nominaciones = datos;
        this.manejarCambioSede(this.sedeSeleccionada);
      },
      error: () => {
        this.cargando = false;
        this.error = 'No se pudieron cargar las nominaciones.';
      },
    });
  }

  manejarCambioSede(sede: Sede | null): void {
    this.sedeSeleccionada = sede;
    this.cerrarDetalle();
    this.filas = sede
      ? this.nominaciones.filter(fila => String(fila['idSede']) === String(sede.idSede))
      : [];
  }

  seleccionarFila(fila: Record<string, unknown>): void {
    this.filaSeleccionada = fila;
    this.cambios.detectChanges();
    this.filaAncla = this.elemento.nativeElement.querySelector('ucb-reporte .reporte__fila--activa');
    this.detalle.nativeElement.showPopover();
    this.posicionarDetalle();
  }

  cerrarDetalle(devolverFoco = false): void {
    if (!this.filaSeleccionada) return;
    const focoEnDetalle = this.detalle.nativeElement.contains(document.activeElement);
    this.detalle.nativeElement.hidePopover();
    if (devolverFoco && focoEnDetalle) {
      this.filaAncla?.querySelector('button')?.focus({ preventScroll: true });
    }
    this.filaSeleccionada = null;
    this.filaAncla = null;
  }

  @HostListener('document:click', ['$event'])
  cerrarAlPulsarFuera(evento: MouseEvent): void {
    const destino = evento.target as Node;
    if (this.filaSeleccionada && !this.detalle.nativeElement.contains(destino) && !this.filaAncla?.contains(destino)) {
      this.cerrarDetalle();
    }
  }

  @HostListener('document:keydown.escape')
  cerrarConEscape(): void {
    this.cerrarDetalle(true);
  }

  @HostListener('window:resize')
  posicionarDetalle(): void {
    if (!this.filaSeleccionada || !this.filaAncla) return;
    if (!this.filaAncla.isConnected) {
      this.cerrarDetalle();
      return;
    }
    const fila = this.filaAncla.getBoundingClientRect();
    const tabla = this.filaAncla.closest('.reporte__scroll')!.getBoundingClientRect();
    if (fila.bottom <= Math.max(tabla.top, 0) || fila.top >= Math.min(tabla.bottom, window.innerHeight)) {
      this.cerrarDetalle();
      return;
    }
    const card = this.detalle.nativeElement;
    const celda = this.filaAncla.cells[0].getBoundingClientRect();
    const margen = 12;
    const espacio = 8;
    const ancho = card.offsetWidth;
    const alto = card.offsetHeight;
    let izquierda = celda.right + espacio;
    let arriba = fila.top;
    if (izquierda + ancho > window.innerWidth - margen) {
      izquierda = Math.max(fila.left, margen);
      arriba = fila.bottom + espacio;
      if (arriba + alto > window.innerHeight - margen) arriba = fila.top - alto - espacio;
    }
    card.style.left = `${Math.max(margen, Math.min(izquierda, window.innerWidth - ancho - margen))}px`;
    card.style.top = `${Math.max(margen, Math.min(arriba, window.innerHeight - alto - margen))}px`;
  }
}
