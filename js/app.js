/* ==========================================================================
   CAPACITY MASTER - MAIN APPLICATION CONTROLLER
   Manages application state, ABM settings, modals, event listeners, and user actions.
   ========================================================================== */

const App = {
  
  // Application State
  state: {
    positions: [],
    tasks: [],
    categories: [],
    currentYear: new Date().getFullYear(),
    currentMonth: new Date().getMonth(),
    filters: {
      searchQuery: '',
      positionIds: [], // Empty array = ALL positions selected
      categories: []   // Empty array = ALL categories selected
    },
    editingTaskId: null,
    editingPositionId: null,
    editingCategoryId: null,
    activeSettingsTab: 'tab-abm-positions'
  },

  /**
   * Application Entrypoint Initialization
   */
  init() {
    this.loadState();

    // Set month display label
    this.updateMonthDisplay();

    // Bind event listeners
    this.bindEvents();

    // Initial render
    this.refreshUI();
  },

  /**
   * Load state from LocalStorage or initialize with SampleData
   */
  loadState() {
    const savedPositions = localStorage.getItem('capacity_positions');
    const savedTasks = localStorage.getItem('capacity_tasks');
    const savedCategories = localStorage.getItem('capacity_categories');

    if (savedPositions && savedTasks) {
      this.state.positions = JSON.parse(savedPositions);
      this.state.tasks = JSON.parse(savedTasks);
      this.state.categories = savedCategories ? JSON.parse(savedCategories) : SampleData.getCategories();
    } else {
      // First time launch: populate sample data
      this.state.positions = SampleData.getPositions();
      this.state.tasks = SampleData.getTasks();
      this.state.categories = SampleData.getCategories();
      this.saveState();
    }
  },

  /**
   * Persist current state to LocalStorage
   */
  saveState() {
    localStorage.setItem('capacity_positions', JSON.stringify(this.state.positions));
    localStorage.setItem('capacity_tasks', JSON.stringify(this.state.tasks));
    localStorage.setItem('capacity_categories', JSON.stringify(this.state.categories));
  },

  /**
   * Refresh all UI elements, stats cards, filter dropdowns, and Gantt matrix
   */
  refreshUI() {
    this.updateStatsCards();
    this.populatePositionFilterDropdowns();
    this.populateCategoryDropdowns();

    const ganttContainer = document.getElementById('gantt-matrix-container');
    GanttRenderer.init(ganttContainer);
    GanttRenderer.render(
      this.state.positions,
      this.state.tasks,
      this.state.categories,
      this.state.currentYear,
      this.state.currentMonth,
      this.state.filters
    );
  },

  /**
   * Update Dashboard Statistics Summary Cards based on active multi-select filters!
   */
  updateStatsCards() {
    const globalMetrics = SaturationEngine.calculateDashboardGlobalMetrics(
      this.state.positions,
      this.state.tasks,
      this.state.currentYear,
      this.state.currentMonth,
      this.state.filters.positionIds,
      this.state.filters.categories
    );

    document.getElementById('stat-global-sat').innerText = `${globalMetrics.globalSaturation.toFixed(1)}%`;
    document.getElementById('stat-overloaded-count').innerText = globalMetrics.overloadedCount;
    document.getElementById('stat-net-capacity-month').innerText = `${Math.round(globalMetrics.totalNetHoursMonth)} h`;
    document.getElementById('stat-assigned-hours-month').innerText = `${Math.round(globalMetrics.totalAssignedHoursMonth)} h`;
  },

  /**
   * Populate filter and modal position select dropdowns (Multi-select support)
   */
  populatePositionFilterDropdowns() {
    const modalSelect = document.getElementById('task-position-id');
    if (modalSelect) {
      modalSelect.innerHTML = this.state.positions.map(p => `<option value="${p.id}">${p.title}</option>`).join('');
    }

    const list = document.getElementById('multiselect-positions-list');
    if (!list) return;

    let html = '';
    this.state.positions.forEach(p => {
      const isChecked = this.state.filters.positionIds.length === 0 || this.state.filters.positionIds.includes(p.id);
      html += `
        <label class="multiselect-item">
          <input type="checkbox" class="chk-position-item" value="${p.id}" ${isChecked ? 'checked' : ''} onchange="App.onPositionCheckboxChange()">
          <span>${p.title}</span>
        </label>
      `;
    });
    list.innerHTML = html;
    this.updatePositionFilterLabel();
  },

  onPositionCheckboxChange() {
    const checkboxes = document.querySelectorAll('.chk-position-item');
    const checkedValues = Array.from(checkboxes).filter(c => c.checked).map(c => c.value);

    if (checkedValues.length === checkboxes.length || checkedValues.length === 0) {
      this.state.filters.positionIds = []; // Empty = ALL
      document.getElementById('chk-all-positions').checked = true;
    } else {
      this.state.filters.positionIds = checkedValues;
      document.getElementById('chk-all-positions').checked = false;
    }

    this.updatePositionFilterLabel();
    this.refreshUI();
  },

  toggleSelectAllPositions(checked) {
    const checkboxes = document.querySelectorAll('.chk-position-item');
    checkboxes.forEach(c => c.checked = checked);
    this.state.filters.positionIds = [];
    this.updatePositionFilterLabel();
    this.refreshUI();
  },

  updatePositionFilterLabel() {
    const labelEl = document.getElementById('multiselect-position-label');
    if (!labelEl) return;

    const total = this.state.positions.length;
    const selectedCount = this.state.filters.positionIds.length;

    if (selectedCount === 0 || selectedCount === total) {
      labelEl.innerText = "Todos los Puestos";
    } else if (selectedCount === 1) {
      const pos = this.state.positions.find(p => p.id === this.state.filters.positionIds[0]);
      labelEl.innerText = pos ? pos.title : "1 Puesto seleccionado";
    } else {
      labelEl.innerText = `${selectedCount} Puestos seleccionados`;
    }
  },

  /**
   * Populate filter and modal category dropdowns (Multi-select support)
   */
  populateCategoryDropdowns() {
    const modalCatSelect = document.getElementById('task-category-input');
    if (modalCatSelect) {
      modalCatSelect.innerHTML = this.state.categories.map(c => `<option value="${c.name}">${c.name}</option>`).join('');
    }

    const list = document.getElementById('multiselect-categories-list');
    if (!list) return;

    let html = '';
    this.state.categories.forEach(c => {
      const isChecked = this.state.filters.categories.length === 0 || this.state.filters.categories.includes(c.name);
      html += `
        <label class="multiselect-item">
          <input type="checkbox" class="chk-category-item" value="${c.name}" ${isChecked ? 'checked' : ''} onchange="App.onCategoryCheckboxChange()">
          <span class="task-category-tag cat-bg-${c.color}">${c.name}</span>
        </label>
      `;
    });
    list.innerHTML = html;
    this.updateCategoryFilterLabel();
  },

  onCategoryCheckboxChange() {
    const checkboxes = document.querySelectorAll('.chk-category-item');
    const checkedValues = Array.from(checkboxes).filter(c => c.checked).map(c => c.value);

    if (checkedValues.length === checkboxes.length || checkedValues.length === 0) {
      this.state.filters.categories = []; // Empty = ALL
      document.getElementById('chk-all-categories').checked = true;
    } else {
      this.state.filters.categories = checkedValues;
      document.getElementById('chk-all-categories').checked = false;
    }

    this.updateCategoryFilterLabel();
    this.refreshUI();
  },

  toggleSelectAllCategories(checked) {
    const checkboxes = document.querySelectorAll('.chk-category-item');
    checkboxes.forEach(c => c.checked = checked);
    this.state.filters.categories = [];
    this.updateCategoryFilterLabel();
    this.refreshUI();
  },

  updateCategoryFilterLabel() {
    const labelEl = document.getElementById('multiselect-category-label');
    if (!labelEl) return;

    const total = this.state.categories.length;
    const selectedCount = this.state.filters.categories.length;

    if (selectedCount === 0 || selectedCount === total) {
      labelEl.innerText = "Todas las Categorías";
    } else if (selectedCount === 1) {
      labelEl.innerText = `${this.state.filters.categories[0]}`;
    } else {
      labelEl.innerText = `${selectedCount} Categorías seleccionadas`;
    }
  },

  /**
   * Toggle Multi-Select Menu Popup
   */
  toggleMultiSelectMenu(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Close other multiselect menus
    document.querySelectorAll('.multiselect-container').forEach(c => {
      if (c.id !== containerId) c.classList.remove('open');
    });

    container.classList.toggle('open');
  },

  /**
   * Date Month Navigation Controls
   */
  prevMonth() {
    if (this.state.currentMonth === 0) {
      this.state.currentMonth = 11;
      this.state.currentYear--;
    } else {
      this.state.currentMonth--;
    }
    this.updateMonthDisplay();
    this.refreshUI();
  },

  nextMonth() {
    if (this.state.currentMonth === 11) {
      this.state.currentMonth = 0;
      this.state.currentYear++;
    } else {
      this.state.currentMonth++;
    }
    this.updateMonthDisplay();
    this.refreshUI();
  },

  goToToday() {
    const today = new Date();
    this.state.currentYear = today.getFullYear();
    this.state.currentMonth = today.getMonth();
    this.updateMonthDisplay();
    this.refreshUI();
  },

  updateMonthDisplay() {
    const dateObj = new Date(this.state.currentYear, this.state.currentMonth, 1);
    const monthStr = dateObj.toLocaleString('es-ES', { month: 'long', year: 'numeric' });
    document.getElementById('current-month-label').innerText = monthStr;
  },

  /**
   * Event Listeners Registration
   */
  bindEvents() {
    // Search input
    document.getElementById('search-query')?.addEventListener('input', (e) => {
      this.state.filters.searchQuery = e.target.value;
      this.refreshUI();
    });

    // Close multiselect dropdowns on outside click
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.multiselect-container')) {
        document.querySelectorAll('.multiselect-container').forEach(c => c.classList.remove('open'));
      }
    });

    // Task Form Submit
    document.getElementById('task-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.saveTaskFromForm();
    });

    // Position Form Submit
    document.getElementById('position-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.savePositionFromForm();
    });
  },

  /* ==========================================================================
     SETTINGS / ABM MODAL & TABS HANDLERS
     ========================================================================== */

  openSettingsModal() {
    const modal = document.getElementById('settings-modal');
    modal.classList.add('active');
    this.switchSettingsTab(this.state.activeSettingsTab);
  },

  closeSettingsModal() {
    document.getElementById('settings-modal').classList.remove('active');
  },

  switchSettingsTab(tabId) {
    this.state.activeSettingsTab = tabId;

    // Toggle tab buttons active class
    document.querySelectorAll('.nav-tab-item').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active'));

    const activeBtn = document.getElementById(tabId === 'tab-abm-positions' ? 'tab-btn-positions' : tabId === 'tab-abm-categories' ? 'tab-btn-categories' : 'tab-btn-tasks');
    if (activeBtn) activeBtn.classList.add('active');

    const activePane = document.getElementById(tabId);
    if (activePane) activePane.classList.add('active');

    // Render table contents for active tab
    if (tabId === 'tab-abm-positions') this.renderPositionsABMTable();
    else if (tabId === 'tab-abm-categories') this.renderCategoriesABMTable();
    else if (tabId === 'tab-abm-tasks') this.renderTasksABMTable();
  },

  /**
   * Render ABM Table: Puestos de Trabajo
   */
  renderPositionsABMTable() {
    const tbody = document.getElementById('abm-positions-tbody');
    if (!tbody) return;

    if (this.state.positions.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:2rem; color:var(--text-muted);">No hay puestos de trabajo registrados.</td></tr>`;
      return;
    }

    let html = '';
    this.state.positions.forEach(pos => {
      const netDailyCap = SaturationEngine.calculateNetDailyCapacity(pos);
      html += `
        <tr>
          <td><strong>${pos.title}</strong></td>
          <td>${pos.department || 'N/A'}</td>
          <td>${pos.startTime} - ${pos.endTime} (${pos.dailyHours}h)</td>
          <td>${pos.restPercentage}%</td>
          <td><span style="color:var(--accent); font-weight:700;">${netDailyCap.toFixed(2)} h</span></td>
          <td style="text-align:right;">
            <div class="abm-actions" style="justify-content:flex-end;">
              <button class="btn-icon" onclick="App.openPositionModal('${pos.id}')" title="Editar Puesto">
                <i class="ri-edit-line"></i>
              </button>
              <button class="btn-icon" onclick="App.deletePosition('${pos.id}')" title="Eliminar Puesto" style="color:#ef4444;">
                <i class="ri-delete-bin-line"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    });
    tbody.innerHTML = html;
  },

  /**
   * Delete Position (Baja de Puesto)
   */
  deletePosition(positionId) {
    const pos = this.state.positions.find(p => p.id === positionId);
    if (!pos) return;

    const associatedTasks = this.state.tasks.filter(t => t.positionId === positionId);
    let confirmMsg = `¿Estás seguro de eliminar el puesto "${pos.title}"?`;
    if (associatedTasks.length > 0) {
      confirmMsg += `\n\nATENCIÓN: También se eliminarán las ${associatedTasks.length} tareas asociadas a este puesto.`;
    }

    if (confirm(confirmMsg)) {
      this.state.positions = this.state.positions.filter(p => p.id !== positionId);
      this.state.tasks = this.state.tasks.filter(t => t.positionId !== positionId);
      this.saveState();
      this.renderPositionsABMTable();
      this.refreshUI();
      this.showToast(`Puesto "${pos.title}" eliminado.`);
    }
  },

  /**
   * Render ABM Table: Categorías
   */
  renderCategoriesABMTable() {
    const tbody = document.getElementById('abm-categories-tbody');
    if (!tbody) return;

    let html = '';
    this.state.categories.forEach(cat => {
      const taskCount = this.state.tasks.filter(t => t.category === cat.name).length;
      html += `
        <tr>
          <td><strong>${cat.name}</strong></td>
          <td><span class="task-category-tag cat-bg-${cat.color}">${cat.name}</span></td>
          <td>${taskCount} tareas</td>
          <td style="text-align:right;">
            <div class="abm-actions" style="justify-content:flex-end;">
              <button class="btn-icon" onclick="App.openCategoryModal('${cat.id}')" title="Editar Categoría">
                <i class="ri-edit-line"></i>
              </button>
              <button class="btn-icon" onclick="App.deleteCategory('${cat.id}')" title="Eliminar Categoría" style="color:#ef4444;">
                <i class="ri-delete-bin-line"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    });
    tbody.innerHTML = html;
  },

  /* ==========================================================================
     CATEGORY MODAL HANDLERS
     ========================================================================== */

  openCategoryModal(catId = null) {
    this.state.editingCategoryId = catId;
    const modal = document.getElementById('category-modal');
    const form = document.getElementById('category-form');
    form.reset();

    let initialColor = 'purpura';

    if (catId) {
      const cat = this.state.categories.find(c => c.id === catId);
      if (cat) {
        document.getElementById('modal-cat-title').innerText = "Editar Categoría";
        document.getElementById('cat-name-input').value = cat.name;
        
        // Map legacy color values to new expanded color palette
        const legacyColorMap = {
          'proyecto': 'purpura',
          'operativo': 'cyan',
          'mantenimiento': 'naranja',
          'reuniones': 'rosa',
          'administrativo': 'gris',
          'incidencias': 'amarillo',
          'custom': 'verde-esmeralda'
        };
        initialColor = legacyColorMap[cat.color] || cat.color || 'purpura';
        document.getElementById('cat-color-input').value = initialColor;
      }
    } else {
      document.getElementById('modal-cat-title').innerText = "Nueva Categoría";
      document.getElementById('cat-color-input').value = 'purpura';
    }

    this.updateCategoryColorPreview(initialColor);
    modal.classList.add('active');
  },

  onCategoryColorSelectChange() {
    const selectedColor = document.getElementById('cat-color-input').value;
    this.updateCategoryColorPreview(selectedColor);
  },

  selectCategoryColorSwatch(colorVal) {
    const select = document.getElementById('cat-color-input');
    if (select) {
      select.value = colorVal;
      this.updateCategoryColorPreview(colorVal);
    }
  },

  updateCategoryColorPreview(colorVal) {
    const dot = document.getElementById('cat-color-preview-dot');
    if (dot) {
      dot.className = `color-indicator-circle cat-bg-${colorVal}`;
    }

    // Update active state in swatch grid
    document.querySelectorAll('.color-swatch-item').forEach(item => {
      if (item.getAttribute('data-color') === colorVal) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  },

  closeCategoryModal() {
    document.getElementById('category-modal').classList.remove('active');
  },

  saveCategoryFromForm() {
    const name = document.getElementById('cat-name-input').value.trim();
    const color = document.getElementById('cat-color-input').value;

    if (!name) {
      this.showToast('Por favor ingrese el nombre de la categoría.');
      return;
    }

    if (this.state.editingCategoryId) {
      const index = this.state.categories.findIndex(c => c.id === this.state.editingCategoryId);
      if (index !== -1) {
        const oldName = this.state.categories[index].name;
        this.state.categories[index] = { id: this.state.editingCategoryId, name, color };
        
        // Update tasks with old category name
        this.state.tasks.forEach(t => {
          if (t.category === oldName) t.category = name;
        });

        this.showToast('Categoría actualizada.');
      }
    } else {
      const newCat = {
        id: 'cat-' + Date.now(),
        name,
        color
      };
      this.state.categories.push(newCat);
      this.showToast('Nueva categoría creada.');
    }

    this.saveState();
    this.closeCategoryModal();
    this.renderCategoriesABMTable();
    this.refreshUI();
  },

  deleteCategory(catId) {
    const cat = this.state.categories.find(c => c.id === catId);
    if (!cat) return;

    const taskCount = this.state.tasks.filter(t => t.category === cat.name).length;
    if (taskCount > 0) {
      this.showToast(`No se puede eliminar la categoría "${cat.name}" porque tiene ${taskCount} tareas asociadas.`);
      return;
    }

    if (confirm(`¿Estás seguro de eliminar la categoría "${cat.name}"?`)) {
      this.state.categories = this.state.categories.filter(c => c.id !== catId);
      this.saveState();
      this.renderCategoriesABMTable();
      this.refreshUI();
      this.showToast(`Categoría "${cat.name}" eliminada.`);
    }
  },

  /**
   * Render ABM Table: Tareas Registradas
   */
  renderTasksABMTable() {
    const tbody = document.getElementById('abm-tasks-tbody');
    if (!tbody) return;

    const query = (document.getElementById('abm-tasks-search')?.value || '').toLowerCase();
    let filtered = this.state.tasks;

    if (query) {
      filtered = filtered.filter(t => t.title.toLowerCase().includes(query) || (t.description || '').toLowerCase().includes(query));
    }

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:2rem; color:var(--text-muted);">No se encontraron tareas.</td></tr>`;
      return;
    }

    let html = '';
    filtered.forEach(task => {
      const pos = this.state.positions.find(p => p.id === task.positionId);
      const posTitle = pos ? pos.title : 'Desconocido';
      const catObj = this.state.categories.find(c => c.name === task.category) || { color: 'proyecto' };

      html += `
        <tr>
          <td><strong>${task.title}</strong></td>
          <td>${posTitle}</td>
          <td><span class="task-category-tag cat-bg-${catObj.color}">${task.category}</span></td>
          <td>${task.startDate} a ${task.endDate}</td>
          <td>${task.hoursPerDay} h/día</td>
          <td>${task.status || 'En Progreso'}</td>
          <td style="text-align:right;">
            <div class="abm-actions" style="justify-content:flex-end;">
              <button class="btn-icon" onclick="App.openTaskModal('${task.id}')" title="Editar Tarea">
                <i class="ri-edit-line"></i>
              </button>
              <button class="btn-icon" onclick="App.deleteTaskFromABM('${task.id}')" title="Eliminar Tarea" style="color:#ef4444;">
                <i class="ri-delete-bin-line"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    });
    tbody.innerHTML = html;
  },

  deleteTaskFromABM(taskId) {
    const task = this.state.tasks.find(t => t.id === taskId);
    if (!task) return;

    if (confirm(`¿Estás seguro de eliminar la tarea "${task.title}"?`)) {
      this.state.tasks = this.state.tasks.filter(t => t.id !== taskId);
      this.saveState();
      this.renderTasksABMTable();
      this.refreshUI();
      this.showToast('Tarea eliminada.');
    }
  },

  /* ==========================================================================
     POSITION MODAL HANDLERS
     ========================================================================== */

  openPositionModal(positionId = null) {
    this.state.editingPositionId = positionId;
    const modal = document.getElementById('position-modal');
    const form = document.getElementById('position-form');
    form.reset();

    if (positionId) {
      const pos = this.state.positions.find(p => p.id === positionId);
      if (pos) {
        document.getElementById('modal-pos-title').innerText = "Editar Puesto de Trabajo";
        document.getElementById('pos-title').value = pos.title;
        document.getElementById('pos-department').value = pos.department || '';
        document.getElementById('pos-daily-hours').value = pos.dailyHours;
        document.getElementById('pos-start-time').value = pos.startTime || '08:00';
        document.getElementById('pos-end-time').value = pos.endTime || '17:00';
        document.getElementById('pos-rest-pct').value = pos.restPercentage;
      }
    } else {
      document.getElementById('modal-pos-title').innerText = "Nuevo Puesto de Trabajo";
    }

    modal.classList.add('active');
  },

  closePositionModal() {
    document.getElementById('position-modal').classList.remove('active');
  },

  savePositionFromForm() {
    const title = document.getElementById('pos-title').value.trim();
    const department = document.getElementById('pos-department').value.trim();
    const dailyHours = parseFloat(document.getElementById('pos-daily-hours').value) || 8.0;
    const startTime = document.getElementById('pos-start-time').value;
    const endTime = document.getElementById('pos-end-time').value;
    const restPercentage = parseFloat(document.getElementById('pos-rest-pct').value) || 0;

    if (!title) {
      this.showToast('Por favor ingrese el nombre del puesto de trabajo.');
      return;
    }

    if (this.state.editingPositionId) {
      const index = this.state.positions.findIndex(p => p.id === this.state.editingPositionId);
      if (index !== -1) {
        this.state.positions[index] = {
          ...this.state.positions[index],
          title,
          department,
          dailyHours,
          startTime,
          endTime,
          restPercentage
        };
        this.showToast('Puesto de trabajo actualizado correctamente.');
      }
    } else {
      const newPos = {
        id: 'pos-' + Date.now(),
        title,
        department,
        dailyHours,
        startTime,
        endTime,
        restPercentage
      };
      this.state.positions.push(newPos);
      this.showToast('Nuevo puesto de trabajo creado.');
    }

    this.saveState();
    this.closePositionModal();
    if (this.state.activeSettingsTab === 'tab-abm-positions') this.renderPositionsABMTable();
    this.refreshUI();
  },

  /* ==========================================================================
     TASK MODAL HANDLERS
     ========================================================================== */

  openTaskModal(taskId = null, defaultPositionId = null) {
    this.state.editingTaskId = taskId;
    const modal = document.getElementById('task-modal');
    const form = document.getElementById('task-form');
    form.reset();

    this.populatePositionFilterDropdowns();
    this.populateCategoryDropdowns();

    if (taskId) {
      const task = this.state.tasks.find(t => t.id === taskId);
      if (task) {
        document.getElementById('modal-task-title').innerText = "Editar Tarea";
        document.getElementById('task-title-input').value = task.title;
        document.getElementById('task-position-id').value = task.positionId;
        document.getElementById('task-category-input').value = task.category;
        document.getElementById('task-start-date').value = task.startDate;
        document.getElementById('task-end-date').value = task.endDate;
        document.getElementById('task-hours-day').value = task.hoursPerDay;
        document.getElementById('task-status').value = task.status || 'En Progreso';
        document.getElementById('task-description').value = task.description || '';
        document.getElementById('btn-delete-task').style.display = 'inline-flex';
      }
    } else {
      document.getElementById('modal-task-title').innerText = "Nueva Tarea / Asignación de Tiempo";
      document.getElementById('btn-delete-task').style.display = 'none';
      
      if (defaultPositionId) {
        document.getElementById('task-position-id').value = defaultPositionId;
      }

      // Default start and end dates to current day
      const todayStr = new Date().toISOString().slice(0, 10);
      document.getElementById('task-start-date').value = todayStr;
      document.getElementById('task-end-date').value = todayStr;
      document.getElementById('task-hours-day').value = 4.0;
    }

    modal.classList.add('active');
  },

  openTaskModalOnDate(positionId, dateStr) {
    this.openTaskModal(null, positionId);
    document.getElementById('task-start-date').value = dateStr;
    document.getElementById('task-end-date').value = dateStr;
  },

  closeTaskModal() {
    document.getElementById('task-modal').classList.remove('active');
  },

  saveTaskFromForm() {
    const title = document.getElementById('task-title-input').value.trim();
    const positionId = document.getElementById('task-position-id').value;
    const category = document.getElementById('task-category-input').value;
    const startDate = document.getElementById('task-start-date').value;
    const endDate = document.getElementById('task-end-date').value;
    const hoursPerDay = parseFloat(document.getElementById('task-hours-day').value) || 0;
    const status = document.getElementById('task-status').value;
    const description = document.getElementById('task-description').value.trim();

    if (!title || !startDate || !endDate) {
      this.showToast('Por favor completa todos los campos obligatorios.');
      return;
    }

    if (new Date(endDate) < new Date(startDate)) {
      this.showToast('La fecha fin debe ser posterior o igual a la fecha inicio.');
      return;
    }

    if (this.state.editingTaskId) {
      const index = this.state.tasks.findIndex(t => t.id === this.state.editingTaskId);
      if (index !== -1) {
        this.state.tasks[index] = {
          ...this.state.tasks[index],
          title,
          positionId,
          category,
          startDate,
          endDate,
          hoursPerDay,
          status,
          description
        };
        this.showToast('Tarea actualizada.');
      }
    } else {
      const newTask = {
        id: 'task-' + Date.now(),
        title,
        positionId,
        category,
        startDate,
        endDate,
        hoursPerDay,
        status,
        description
      };
      this.state.tasks.push(newTask);
      this.showToast('Nueva tarea registrada.');
    }

    this.saveState();
    this.closeTaskModal();
    if (this.state.activeSettingsTab === 'tab-abm-tasks') this.renderTasksABMTable();
    this.refreshUI();
  },

  deleteCurrentTask() {
    if (!this.state.editingTaskId) return;
    if (confirm('¿Estás seguro de eliminar esta tarea?')) {
      this.state.tasks = this.state.tasks.filter(t => t.id !== this.state.editingTaskId);
      this.saveState();
      this.closeTaskModal();
      if (this.state.activeSettingsTab === 'tab-abm-tasks') this.renderTasksABMTable();
      this.refreshUI();
      this.showToast('Tarea eliminada.');
    }
  },

  /* ==========================================================================
     EXPORT & IMPORT ACTIONS
     ========================================================================== */

  exportExcel() {
    ExportEngine.exportToExcel(
      this.state.positions,
      this.state.tasks,
      this.state.currentYear,
      this.state.currentMonth
    );
    this.showToast('Exportación a Excel completada.');
  },

  exportCSV() {
    ExportEngine.exportToCSV(
      this.state.positions,
      this.state.tasks,
      this.state.currentYear,
      this.state.currentMonth
    );
    this.showToast('Exportación a CSV completada.');
  },

  exportBackupJSON() {
    ExportEngine.exportJSONBackup(this.state.positions, this.state.tasks);
    this.showToast('Respaldo de datos JSON guardado.');
  },

  importBackupJSON(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.positions && data.tasks) {
          this.state.positions = data.positions;
          this.state.tasks = data.tasks;
          this.saveState();
          this.refreshUI();
          this.showToast('Datos importados con éxito.');
        } else {
          this.showToast('El archivo JSON no tiene el formato correcto de Capacity Master.');
        }
      } catch (err) {
        this.showToast('Error al leer el archivo JSON.');
      }
    };
    reader.readAsText(file);
  },

  resetToSampleData() {
    if (confirm('¿Deseas restaurar los datos de muestra iniciales? Se reemplazarán las tareas actuales.')) {
      this.state.positions = SampleData.getPositions();
      this.state.tasks = SampleData.getTasks();
      this.state.categories = SampleData.getCategories();
      this.saveState();
      this.refreshUI();
      this.showToast('Datos de muestra restaurados.');
    }
  },

  /**
   * Toast Notification Helper
   */
  showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="ri-information-line" style="color:var(--accent);"></i> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
};

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => App.init());
