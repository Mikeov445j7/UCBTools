import { Component, EventEmitter, Input, Output } from '@angular/core';

import { TarjetaSeleccionDatos, TarjetaSeleccionEstado } from './tarjeta-seleccion.model';

@Component({
  selector: 'ucb-tarjeta-seleccion',
  standalone: false,
  templateUrl: './tarjeta-seleccion.component.html',
  styleUrls: ['./tarjeta-seleccion.component.scss'],
})
export class TarjetaSeleccionComponent {
  @Input() datos: TarjetaSeleccionDatos = { titulo: '' };
  @Input() estado: TarjetaSeleccionEstado = {};

  @Output() seleccionar = new EventEmitter<void>();

  onClickTarjeta(): void {
    this.seleccionar.emit();
  }
}
