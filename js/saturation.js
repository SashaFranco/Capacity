/* ==========================================================================
   CAPACITY MASTER - SATURATION & EFFORT CALCULATION ENGINE
   Quantifies work, effective capacity, rest percentages, and workload saturation.
   ========================================================================== */

const SaturationEngine = {

  /**
   * Calculate Gross Daily Working Hours from start and end times or fixed daily hours.
   */
  calculateGrossDailyHours(position) {
    if (position.dailyHours && position.dailyHours > 0) {
      return parseFloat(position.dailyHours);
    }
    if (position.startTime && position.endTime) {
      const [startH, startM] = position.startTime.split(':').map(Number);
      const [endH, endM] = position.endTime.split(':').map(Number);
      const startMinutes = startH * 60 + startM;
      const endMinutes = endH * 60 + endM;
      if (endMinutes > startMinutes) {
        return (endMinutes - startMinutes) / 60;
      }
    }
    return 8.0; // Default fallback to 8 hours
  },

  /**
   * Calculate Net Daily Capacity after deducting rest percentage.
   * Net Capacity = Gross Hours * (1 - Rest % / 100)
   */
  calculateNetDailyCapacity(position) {
    const grossHours = this.calculateGrossDailyHours(position);
    const restPct = parseFloat(position.restPercentage) || 0;
    const netCapacity = grossHours * (1 - (restPct / 100));
    return Math.max(0, netCapacity);
  },

  /**
   * Get total assigned task hours for a specific position on a specific date string (YYYY-MM-DD),
   * optionally filtering by selected categories.
   */
  getDailyAssignedHours(positionId, dateStr, tasks, selectedCategories = []) {
    const targetDate = new Date(dateStr + "T00:00:00");
    let totalHours = 0;

    tasks.forEach(task => {
      if (task.positionId !== positionId) return;

      // Category filter check (if selectedCategories is non-empty)
      if (selectedCategories && selectedCategories.length > 0) {
        if (!selectedCategories.includes(task.category)) return;
      }

      const startDate = new Date(task.startDate + "T00:00:00");
      const endDate = new Date(task.endDate + "T00:00:00");

      if (targetDate >= startDate && targetDate <= endDate) {
        totalHours += parseFloat(task.hoursPerDay || 0);
      }
    });

    return totalHours;
  },

  /**
   * Calculate daily saturation percentage for a position on a date
   */
  calculateDailySaturation(position, dateStr, tasks, selectedCategories = []) {
    const netCapacity = this.calculateNetDailyCapacity(position);
    if (netCapacity === 0) return { saturation: 0, assignedHours: 0, netCapacity: 0, status: 'under' };

    const assignedHours = this.getDailyAssignedHours(position.id, dateStr, tasks, selectedCategories);
    const saturation = (assignedHours / netCapacity) * 100;

    let status = 'under';
    if (saturation >= 80 && saturation <= 100) {
      status = 'optimal';
    } else if (saturation > 100 && saturation <= 120) {
      status = 'warning';
    } else if (saturation > 120) {
      status = 'critical';
    }

    return {
      saturation,
      assignedHours,
      netCapacity,
      status
    };
  },

  /**
   * Calculate monthly aggregate metrics for a position
   */
  calculateMonthlySaturation(position, tasks, year, month, selectedCategories = []) {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let totalAssignedHours = 0;
    let totalWorkingDays = 0;
    let sumSaturation = 0;

    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(year, month, day);
      const dayOfWeek = dateObj.getDay(); // 0: Sun, 6: Sat

      // Count workdays (Mon-Fri) or days with tasks
      const dateStr = dateObj.toISOString().slice(0, 10);
      const dayData = this.calculateDailySaturation(position, dateStr, tasks, selectedCategories);

      if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Mon to Fri
        totalWorkingDays++;
        sumSaturation += dayData.saturation;
      }

      totalAssignedHours += dayData.assignedHours;
    }

    const avgSaturation = totalWorkingDays > 0 ? (sumSaturation / totalWorkingDays) : 0;
    
    let statusLabel = 'Bajo Carga';
    let statusClass = 'sat-under';

    if (avgSaturation >= 80 && avgSaturation <= 100) {
      statusLabel = 'Carga Óptima';
      statusClass = 'sat-optimal';
    } else if (avgSaturation > 100 && avgSaturation <= 120) {
      statusLabel = 'Sobrecargado';
      statusClass = 'sat-warning';
    } else if (avgSaturation > 120) {
      statusLabel = 'Sobresaturado Crítico';
      statusClass = 'sat-critical';
    }

    return {
      totalAssignedHours,
      totalWorkingDays,
      averageSaturation: avgSaturation,
      statusLabel,
      statusClass
    };
  },

  /**
   * Calculate overall global dashboard metrics for the currently selected month,
   * taking into account active multi-select position and category filters!
   */
  calculateDashboardGlobalMetrics(positions, tasks, year, month, selectedPositionIds = [], selectedCategories = []) {
    let totalNetHoursMonth = 0;
    let totalAssignedHoursMonth = 0;
    let overloadedCount = 0;
    let optimalCount = 0;

    // Filter positions based on selectedPositionIds
    let activePositions = positions;
    if (selectedPositionIds && selectedPositionIds.length > 0) {
      activePositions = positions.filter(p => selectedPositionIds.includes(p.id));
    }

    activePositions.forEach(pos => {
      const netDaily = this.calculateNetDailyCapacity(pos);
      const metrics = this.calculateMonthlySaturation(pos, tasks, year, month, selectedCategories);
      
      totalNetHoursMonth += netDaily * metrics.totalWorkingDays;
      totalAssignedHoursMonth += metrics.totalAssignedHours;

      if (metrics.averageSaturation > 100) {
        overloadedCount++;
      } else if (metrics.averageSaturation >= 80) {
        optimalCount++;
      }
    });

    const globalSaturation = totalNetHoursMonth > 0 ? (totalAssignedHoursMonth / totalNetHoursMonth) * 100 : 0;

    return {
      totalPositions: activePositions.length,
      totalNetHoursMonth,
      totalAssignedHoursMonth,
      globalSaturation,
      overloadedCount,
      optimalCount
    };
  }
};
