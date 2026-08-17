# 📊 Capacity Master - Gestión de Saturación y Esfuerzo de Puestos de Trabajo

**Capacity Master** es una aplicación de escritorio portátil (no instalable) diseñada para cuantificar el trabajo, el esfuerzo laboral y el nivel de saturación de puestos de trabajo de manera gráfica, precisa y visual estilo MS Project.

---

## 🌟 Características Principales

- ⏱️ **Configuración de Jornada y Descanso**: Define horarios de inicio y fin, horas brutas y porcentaje de descanso para calcular la **Capacidad Neta Efectiva** por puesto.
- 📅 **Carga de Tiempos por Fechas**: Registro de tareas a pasado, presente y futuro con duración en horas/día, estado y descripción.
- 📈 **Matriz Gráfica estilo MS Project / Gantt**:
  - **Columnas**: Días del mes (1 al 31) con resaltado de fines de semana y el día actual.
  - **Filas**: Puestos de trabajo con tareas anidadas agrupadas por categorías.
  - **Mapa de Calor Diario**: Código de color dinámico (<80% Cyan, 80-100% Verde, 101-120% Naranja, >120% Rojo).
- ⚙️ **Panel de Configuración y ABM Completo**:
  - **ABM Puestos**: Alta, baja y modificación de jornadas y descansos.
  - **ABM Categorías**: Creación de categorías personalizadas con paleta ampliada de colores (sin etiquetas entre paréntesis) y círculos indicadores de ayuda visual.
  - **ABM Tareas**: Buscador y tabla centralizada para editar o eliminar tareas de forma masiva.
- 🎯 **Filtros Múltiples e Impacto en KPIs**:
  - Filtros de **Selección Múltiple (Checkboxes o Todos)** para Puestos y Categorías.
  - **Recálculo Dinámico**: La *Saturación Global Mes*, *Puestos Sobrecargados*, *Capacidad Neta Mes* y *Horas Asignadas* se ajustan al instante según los puestos y categorías seleccionados.
- 📁 **Exportación Multiformato**:
  - Exportación a **Excel (`.xls`)** con tablas formateadas.
  - Exportación a **CSV** con codificación UTF-8 BOM.
  - Respaldo e Importación completa en **JSON** 100% offline.

---

## 📐 Fórmulas de Cálculo

### Capacidad Neta Diaria
$$\text{Capacidad Neta (h)} = \text{Horas Brutas Jornada} \times \left(1 - \frac{\% \text{Descanso}}{100}\right)$$

### Saturación Diaria / Mensual
$$\text{Saturación (\%)} = \left(\frac{\text{Horas Asignadas Totales}}{\text{Capacidad Neta}}\right) \times 100$$

### Escala de Colores de Saturación
- 🟦 **< 80%**: Capacidad Disponible / Sub-utilizado (Cyan)
- 🟩 **80% - 100%**: Carga Óptima (Verde)
- 🟧 **101% - 120%**: Sobrecarga / Alerta (Naranja)
- 🟥 **> 120%**: Sobresaturación Crítica (Rojo)

---

## 🚀 Instrucciones de Ejecución (Sin Instalación)

1. **Vía Batch en Windows (Recomendado)**:
   - Haz doble clic en `ejecutar_app.bat`. Se abrirá la aplicación en una ventana de escritorio independiente.
2. **Vía Navegador Directo**:
   - Abre `index.html` en cualquier navegador web.
3. **Vía Lanzador Python**:
   - Ejecuta `python app.py` para abrir una ventana GUI con PyQt5 / WebEngine.

---

## 🛠️ Tecnologías Utilizadas

- **Core**: HTML5, CSS3 Vanilla (Glassmorphism Dark Theme Design System), JavaScript (ES6+).
- **Icons & Typography**: Remix Icon, Google Fonts (Inter).
- **Python Launcher**: Python 3, PyQt5 / WebEngine.
- **Persistencia**: LocalStorage HTML5 + Archivos JSON portátiles.

---

## 📜 Licencia

Desarrollado para la gestión eficiente del rendimiento laboral y la planificación de capacidad.
