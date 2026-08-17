/* ==========================================================================
   CAPACITY MASTER - SAMPLE INITIAL DATASET
   Pre-loaded data for immediate quantification testing.
   ========================================================================== */

const SampleData = {
  getPositions() {
    return [
      {
        id: "pos-1",
        title: "Analista Senior de Operaciones",
        department: "Operaciones",
        dailyHours: 8.0,
        startTime: "08:00",
        endTime: "17:00",
        restPercentage: 15 // 15% rest time -> 6.8h net capacity
      },
      {
        id: "pos-2",
        title: "Desarrollador FullStack / Lead",
        department: "Tecnología",
        dailyHours: 8.0,
        startTime: "09:00",
        endTime: "18:00",
        restPercentage: 10 // 10% rest time -> 7.2h net capacity
      },
      {
        id: "pos-3",
        title: "Coordinador de Proyectos PMO",
        department: "Gestión de Proyectos",
        dailyHours: 8.0,
        startTime: "08:30",
        endTime: "17:30",
        restPercentage: 20 // 20% rest time -> 6.4h net capacity
      },
      {
        id: "pos-4",
        title: "Especialista de Infraestructura",
        department: "TI & Soporte",
        dailyHours: 7.5,
        startTime: "08:00",
        endTime: "16:00",
        restPercentage: 10 // 10% rest time -> 6.75h net capacity
      }
    ];
  },

  getCategories() {
    return [
      { id: "cat-1", name: "Proyectos", color: "proyecto" },
      { id: "cat-2", name: "Operativo", color: "operativo" },
      { id: "cat-3", name: "Mantenimiento", color: "mantenimiento" },
      { id: "cat-4", name: "Reuniones", color: "reuniones" },
      { id: "cat-5", name: "Administrativo", color: "administrativo" },
      { id: "cat-6", name: "Incidencias", color: "incidencias" }
    ];
  },

  getTasks() {
    // Current year/month dynamic formatting for dates (August 2026)
    const today = new Date();
    const Y = today.getFullYear();
    const M = String(today.getMonth() + 1).padStart(2, '0');

    return [
      // Tasks for Analista Senior de Operaciones (Overloaded around Aug 10-15)
      {
        id: "task-101",
        positionId: "pos-1",
        title: "Migración de Base de Datos Operativa",
        category: "Proyectos",
        startDate: `${Y}-${M}-03`,
        endDate: `${Y}-${M}-07`,
        hoursPerDay: 5.0,
        status: "Completado",
        description: "Actualización de esquema y validación de integridad de datos."
      },
      {
        id: "task-102",
        positionId: "pos-1",
        title: "Auditoría de Procesos Mensuales",
        category: "Operativo",
        startDate: `${Y}-${M}-05`,
        endDate: `${Y}-${M}-12`,
        hoursPerDay: 4.0,
        status: "En Progreso",
        description: "Revisión de flujos de trabajo y tiempos de atención."
      },
      {
        id: "task-103",
        positionId: "pos-1",
        title: "Reuniones de Sincronización con Clientes",
        category: "Reuniones",
        startDate: `${Y}-${M}-10`,
        endDate: `${Y}-${M}-14`,
        hoursPerDay: 3.0,
        status: "En Progreso",
        description: "Presentación de avances del trimestre."
      },

      // Tasks for Desarrollador Lead (Optimally loaded)
      {
        id: "task-201",
        positionId: "pos-2",
        title: "Implementación de Módulo de Autenticación",
        category: "Proyectos",
        startDate: `${Y}-${M}-01`,
        endDate: `${Y}-${M}-08`,
        hoursPerDay: 6.0,
        status: "Completado",
        description: "Integración OAuth2 y JWT para la app."
      },
      {
        id: "task-202",
        positionId: "pos-2",
        title: "Refactorización de APIs Legacy",
        category: "Mantenimiento",
        startDate: `${Y}-${M}-11`,
        endDate: `${Y}-${M}-18`,
        hoursPerDay: 5.0,
        status: "En Progreso",
        description: "Optimización de endpoints lentos y caché en Redis."
      },
      {
        id: "task-203",
        positionId: "pos-2",
        title: "Code Review & Mentoring Junior",
        category: "Administrativo",
        startDate: `${Y}-${M}-15`,
        endDate: `${Y}-${M}-25`,
        hoursPerDay: 2.0,
        status: "Planificado",
        description: "Revisiones diarias de Pull Requests de la celda de desarrollo."
      },

      // Tasks for Coordinador de Proyectos PMO (Heavy meetings & planning)
      {
        id: "task-301",
        positionId: "pos-3",
        title: "Planificación Estratégica Q4",
        category: "Proyectos",
        startDate: `${Y}-${M}-04`,
        endDate: `${Y}-${M}-10`,
        hoursPerDay: 5.0,
        status: "Completado",
        description: "Definición de OKRs y cronograma para el cuarto trimestre."
      },
      {
        id: "task-302",
        positionId: "pos-3",
        title: "Comité Ejecutivo y Reporte de Avance",
        category: "Reuniones",
        startDate: `${Y}-${M}-12`,
        endDate: `${Y}-${M}-19`,
        hoursPerDay: 4.5,
        status: "En Progreso",
        description: "Elaboración de tableros directivos."
      },
      {
        id: "task-303",
        positionId: "pos-3",
        title: "Atención de Incidencia en Entregables",
        category: "Incidencias",
        startDate: `${Y}-${M}-13`,
        endDate: `${Y}-${M}-14`,
        hoursPerDay: 3.5,
        status: "En Progreso",
        description: "Resolución de desvíos en presupuesto de cliente clave."
      },

      // Tasks for Especialista de Infraestructura
      {
        id: "task-401",
        positionId: "pos-4",
        title: "Mantenimiento de Servidores y Backups",
        category: "Mantenimiento",
        startDate: `${Y}-${M}-02`,
        endDate: `${Y}-${M}-28`,
        hoursPerDay: 3.0,
        status: "En Progreso",
        description: "Rutina diaria de parches de seguridad y copias de seguridad."
      },
      {
        id: "task-402",
        positionId: "pos-4",
        title: "Despliegue de Clusters Kubernetes",
        category: "Proyectos",
        startDate: `${Y}-${M}-18`,
        endDate: `${Y}-${M}-26`,
        hoursPerDay: 4.0,
        status: "Planificado",
        description: "Configuración de nuevos nodos de cómputo en la nube."
      }
    ];
  }
};
