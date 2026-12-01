export type TipoBadgeTarjeta = 'amarillo' | 'verde' | 'azul' | 'gris';

export interface TarjetaSeleccionDatos {
  titulo: string;
  subtitulo?: string;
  subtituloCursiva?: boolean;
  tagIzquierdo?: string;
  tagDerecho?: string;
  metaPrincipalEtiqueta?: string;
  metaPrincipalValor?: string;
  metaSecundarioIzquierda?: string;
  badgeDerecha?: string;
  tipoBadge?: TipoBadgeTarjeta;
}

export interface TarjetaSeleccionEstado {
  seleccionada?: boolean;
  inactiva?: boolean;
  textoCinta?: string;
}
