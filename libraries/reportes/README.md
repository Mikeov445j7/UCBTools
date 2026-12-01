# Reportes

Tabla visual para Angular 18. Recibe filas y un arreglo de configuración; devuelve el registro completo al seleccionarlo. La página se encarga de cargar los datos y mostrar su detalle.

Importa `ReporteComponent` en `imports` de tu componente o módulo. Si ya usas `ReportesModule`, puedes conservar ese import.

```ts
arrayConfig = [{
  visibles: ['provisionNacional', 'idSede', 'sexo', 'fechaRegistro'],
  filtros: ['sexo'],
  buscador: 'provisionNacional',
  etiquetas: { idSede: 'Sede' },
}];

filas: Record<string, unknown>[] = [];
filaSeleccionada: Record<string, unknown> | null = null;
```

```html
<ucb-reporte [datos]="filas" [config]="arrayConfig"
  (filaSeleccionada)="filaSeleccionada = $event">
</ucb-reporte>
```

La tabla usa el primer objeto del arreglo. Todas las propiedades son opcionales: con `[]` o `[{}]` muestra las columnas detectadas. Los encabezados salen de las claves camelCase (`fechaRegistro` → `Fecha registro`) y `etiquetas` permite personalizarlos. Los filtros se combinan y la búsqueda ignora mayúsculas y acentos. La fila puede seleccionarse con clic o mediante el botón de la primera celda usando teclado.

Ejemplo funcionando: `/reportes`. Allí se cargan las nominaciones, se filtran por la sede elegida y se muestra el detalle de la fila seleccionada.
