/* ==========================================================================
   CAPACITY MASTER - PROJECT GANTT & SATURATION MATRIX RENDERER
   Columns: Days of the Month | Rows: Job Positions & Tasks
   ========================================================================== */

const GanttRenderer = {
  
  container: null,
  currentYear: new Date().getFullYear(),
  currentMonth: new Date().getMonth(), // 0-indexed (0: Jan, 7: Aug)

  init(containerElement) {
    this.container = containerElement;
  },

  /**
   * Render the complete Gantt Grid Matrix
   */
  render(positions, tasks, categories, year, month, filters = {}) {
    this.currentYear = year;
    this.currentMonth = month;

    if (!this.container) return;

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    const isCurrentMonthActual = (today.getFullYear() === year && today.getMonth() === month);
    const actualTodayNum = isCurrentMonthActual ? today.getDate() : -1;

    // Filter positions and tasks based on single or multi-select filters
    let filteredPositions = [...positions];
    if (filters.positionIds && filters.positionIds.length > 0) {
      filteredPositions = filteredPositions.filter(p => filters.positionIds.includes(p.id));
    } else if (filters.positionId) {
      filteredPositions = filteredPositions.filter(p => p.id === filters.positionId);
    }

    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      filteredPositions = filteredPositions.filter(p => 
        p.title.toLowerCase().includes(q) || p.department.toLowerCase().includes(q)
      );
    }

    // Determine active category filters array
    let selectedCategories = [];
    if (filters.categories && filters.categories.length > 0) {
      selectedCategories = filters.categories;
    } else if (filters.category) {
      selectedCategories = [filters.category];
    }

    if (filteredPositions.length === 0) {
      this.container.innerHTML = `
        <div class="empty-state">
          <i class="ri-search-eye-line"></i>
          <h3>No se encontraron puestos de trabajo</h3>
          <p>Prueba con otros criterios de búsqueda o ajusta los filtros.</p>
        </div>
      `;
      return;
    }

    let tableHtml = `<table class="gantt-table"><thead><tr>`;

    // 1. Header Column: Puesto / Tarea Header
    tableHtml += `<th class="col-position-header">Puestos de Trabajo & Tareas</th>`;

    // 2. Day Column Headers (1 to daysInMonth)
    const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(year, month, day);
      const dayOfWeek = dateObj.getDay();
      const isWeekend = (dayOfWeek === 0 || dayOfWeek === 6);
      const isToday = (day === actualTodayNum);

      let classes = 'day-header-cell';
      if (isWeekend) classes += ' is-weekend';
      if (isToday) classes += ' is-today';

      tableHtml += `
        <th class="${classes}" title="${dayNames[dayOfWeek]} ${day}/${month + 1}/${year}">
          <span class="weekday">${dayNames[dayOfWeek]}</span>
          <span class="day-number">${day}</span>
        </th>
      `;
    }
    tableHtml += `</tr></thead><tbody>`;

    // 3. Render Positions and their Nested Tasks
    filteredPositions.forEach(pos => {
      const netCapacity = SaturationEngine.calculateNetDailyCapacity(pos);
      const posTasks = tasks.filter(t => t.positionId === pos.id);

      // Filter tasks by active categories
      let visibleTasks = posTasks;
      if (selectedCategories.length > 0) {
        visibleTasks = visibleTasks.filter(t => selectedCategories.includes(t.category));
      }

      // Position Summary Header Row
      tableHtml += `<tr class="position-section-row">`;
      
      // Position Info Sticky Cell
      tableHtml += `
        <td class="position-info-cell">
          <div class="position-title">
            <span>${this.escapeHtml(pos.title)}</span>
            <button class="btn-icon" onclick="App.openTaskModal(null, '${pos.id}')" title="Agregar Tarea a este puesto">
              <i class="ri-add-line"></i>
            </button>
          </div>
          <div class="position-meta">
            <span><i class="ri-time-line"></i> ${pos.startTime} - ${pos.endTime} (${pos.dailyHours}h)</span>
            <span class="position-badge-capacity">Descanso: ${pos.restPercentage}% (Neta: ${netCapacity.toFixed(1)}h/d)</span>
          </div>
        </td>
      `;

      // Position Daily Saturation Heatmap Cells
      for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const satData = SaturationEngine.calculateDailySaturation(pos, dateStr, tasks, selectedCategories);

        let cellClass = `sat-day-cell sat-val-${satData.status}`;
        let displayVal = satData.assignedHours > 0 ? `${Math.round(satData.saturation)}%` : '-';

        const tooltipMsg = `Fecha: ${dateStr}&#10;Puesto: ${pos.title}&#10;Horas Asignadas: ${satData.assignedHours}h&#10;Capacidad Neta: ${netCapacity.toFixed(2)}h&#10;Saturación: ${satData.saturation.toFixed(1)}%`;

        tableHtml += `
          <td class="${cellClass}" title="${tooltipMsg}" onclick="App.openTaskModalOnDate('${pos.id}', '${dateStr}')">
            ${displayVal}
          </td>
        `;
      }
      tableHtml += `</tr>`;

      // Render Nested Task Rows
      visibleTasks.forEach(task => {
        const categoryObj = categories.find(c => c.name === task.category) || { color: 'proyecto' };
        
        tableHtml += `<tr class="task-row">`;
        
        // Task Title & Category Cell
        tableHtml += `
          <td class="task-name-cell">
            <div class="task-title" title="${this.escapeHtml(task.title)}">${this.escapeHtml(task.title)}</div>
            <div>
              <span class="task-category-tag cat-bg-${categoryObj.color}">${task.category}</span>
              <span style="font-size:0.7rem; color: var(--text-dim); margin-left: 6px;">(${task.hoursPerDay}h/día)</span>
              <button style="background:none; border:none; color:var(--text-muted); cursor:pointer; font-size:0.8rem; margin-left:4px;" onclick="App.openTaskModal('${task.id}')" title="Editar Tarea">
                <i class="ri-edit-line"></i>
              </button>
            </div>
          </td>
        `;

        // Task Bar Spanning Cells Across Days
        const taskStart = new Date(task.startDate + "T00:00:00");
        const taskEnd = new Date(task.endDate + "T00:00:00");

        for (let day = 1; day <= daysInMonth; day++) {
          const currentCellDate = new Date(year, month, day);
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          
          const dayOfWeek = currentCellDate.getDay();
          const isWeekend = (dayOfWeek === 0 || dayOfWeek === 6);
          const isToday = (day === actualTodayNum);

          let gridCellClass = 'grid-day-cell';
          if (isWeekend) gridCellClass += ' is-weekend';
          if (isToday) gridCellClass += ' is-today';

          const isInRange = (currentCellDate >= taskStart && currentCellDate <= taskEnd);

          tableHtml += `<td class="${gridCellClass}">`;

          if (isInRange) {
            const isStartDay = (currentCellDate.getTime() === taskStart.getTime() || day === 1);
            const isEndDay = (currentCellDate.getTime() === taskEnd.getTime() || day === daysInMonth);

            let barClasses = `task-bar-segment cat-bg-${categoryObj.color}`;
            if (isStartDay) barClasses += ' bar-start';
            if (isEndDay) barClasses += ' bar-end';

            const barTooltip = `${task.title}&#10;Categoría: ${task.category}&#10;Rango: ${task.startDate} a ${task.endDate}&#10;Carga: ${task.hoursPerDay}h/día`;

            tableHtml += `
              <div class="${barClasses}" title="${barTooltip}" onclick="App.openTaskModal('${task.id}')">
                ${isStartDay ? `<span style="padding-left:4px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${task.title}</span>` : ''}
              </div>
            `;
          }

          tableHtml += `</td>`;
        }

        tableHtml += `</tr>`;
      });
    });

    tableHtml += `</tbody></table>`;
    this.container.innerHTML = tableHtml;
  },

  escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
};
