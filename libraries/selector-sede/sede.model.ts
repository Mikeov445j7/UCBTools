export interface Sede {
  idSede: number;
  sigla: string;
  nombre: string;
}

export interface SelectorSedeEstado {
  cargando?: boolean;
  error?: string | null;
}
