/* ==========================================================================
   CAPACITY MASTER - EXPORT & DATA PERSISTENCE ENGINE
   Supports Excel (.xlsx format), CSV (UTF-8 BOM), and JSON Backup/Restore
   ========================================================================== */

const ExportEngine = {
  
  /**
   * Export Capacity Data to CSV
   */
  exportToCSV(positions, tasks, currentYear, currentMonth) {
    const monthName = new Date(currentYear, currentMonth, 1).toLocaleString('es-ES', { month: 'long' });
    let csvContent = "\uFEFF"; // UTF-8 BOM for Excel compatibility with Spanish characters

    // Section 1: Positions & Saturation Summary
    csvContent += `REPORTES DE SATURACIÓN Y CAPACIDAD - ${monthName.toUpperCase()} ${currentYear}\n`;
    csvContent += `Fecha de Generación:;${new Date().toLocaleString('es-ES')}\n\n`;

    csvContent += `RESUMEN DE PUESTOS DE TRABAJO Y SATURACIÓN MES\n`;
    csvContent += `ID Puesto;Puesto / Persona;Horas Jornada;Horario;% Descanso;Capacidad Neta Diaria (h);Horas Asignadas Mes (h);% Saturación Promedio;Estado\n`;

    positions.forEach(pos => {
      const netDailyCap = SaturationEngine.calculateNetDailyCapacity(pos);
      const monthlyMetrics = SaturationEngine.calculateMonthlySaturation(pos, tasks, currentYear, currentMonth);

      csvContent += `"${pos.id}";"${pos.title}";${pos.dailyHours};"${pos.startTime} - ${pos.endTime}";${pos.restPercentage}%;${netDailyCap.toFixed(2)};${monthlyMetrics.totalAssignedHours.toFixed(1)};${monthlyMetrics.averageSaturation.toFixed(1)}%;"${monthlyMetrics.statusLabel}"\n`;
    });

    csvContent += `\n\n`;

    // Section 2: Detailed Tasks List
    csvContent += `DETALLE COMPLETO DE TAREAS REGISTRADAS\n`;
    csvContent += `ID Tarea;Puesto / Asignado;Título Tarea;Categoría;Fecha Inicio;Fecha Fin;Horas/Día;Horas Totales;Estado;Descripción\n`;

    tasks.forEach(t => {
      const pos = positions.find(p => p.id === t.positionId);
      const posTitle = pos ? pos.title : 'Desconocido';
      
      // Calculate total work days in range
      const startDate = new Date(t.startDate);
      const endDate = new Date(t.endDate);
      const diffTime = Math.abs(endDate - startDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      const totalTaskHours = diffDays * t.hoursPerDay;

      csvContent += `"${t.id}";"${posTitle}";"${t.title}";"${t.category}";${t.startDate};${t.endDate};${t.hoursPerDay};${totalTaskHours};"${t.status || 'En Progreso'}";"${(t.description || '').replace(/"/g, '""')}"\n`;
    });

    // Trigger Download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Capacity_Master_Saturacion_${monthName}_${currentYear}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  /**
   * Export to native Excel Spreadsheet (.xls / XML Spreadsheet format)
   * Opens natively in Microsoft Excel with formatted tables and color styling.
   */
  exportToExcel(positions, tasks, currentYear, currentMonth) {
    const monthName = new Date(currentYear, currentMonth, 1).toLocaleString('es-ES', { month: 'long' });
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    let xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:html="http://www.w3.org/TR/REC-html40">
 <Styles>
  <Style ss:ID="Default" ss:Name="Normal">
   <Alignment ss:Vertical="Bottom"/>
   <Font ss:FontName="Calibri" x:Family="Swiss" ss:Size="11" ss:Color="#000000"/>
  </Style>
  <Style ss:ID="TitleStyle">
   <Font ss:FontName="Calibri" ss:Size="16" ss:Bold="1" ss:Color="#1E293B"/>
   <Alignment ss:Horizontal="Left" ss:Vertical="Center"/>
  </Style>
  <Style ss:ID="HeaderStyle">
   <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#1E293B" ss:Pattern="Solid"/>
   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
  </Style>
  <Style ss:ID="SubHeaderStyle">
   <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#334155"/>
   <Interior ss:Color="#E2E8F0" ss:Pattern="Solid"/>
  </Style>
  <Style ss:ID="SatOptimal">
   <Font ss:Color="#166534" ss:Bold="1"/>
   <Interior ss:Color="#DCFCE7" ss:Pattern="Solid"/>
   <Alignment ss:Horizontal="Center"/>
  </Style>
  <Style ss:ID="SatWarning">
   <Font ss:Color="#9A3412" ss:Bold="1"/>
   <Interior ss:Color="#FFEDD5" ss:Pattern="Solid"/>
   <Alignment ss:Horizontal="Center"/>
  </Style>
  <Style ss:ID="SatCritical">
   <Font ss:Color="#991B1B" ss:Bold="1"/>
   <Interior ss:Color="#FEE2E2" ss:Pattern="Solid"/>
   <Alignment ss:Horizontal="Center"/>
  </Style>
  <Style ss:ID="SatUnder">
   <Font ss:Color="#075985" ss:Bold="1"/>
   <Interior ss:Color="#E0F2FE" ss:Pattern="Solid"/>
   <Alignment ss:Horizontal="Center"/>
  </Style>
 </Styles>

 <Worksheet ss:Name="Resumen Saturación">
  <Table>
   <Column ss:Width="160"/>
   <Column ss:Width="90"/>
   <Column ss:Width="90"/>
   <Column ss:Width="90"/>
   <Column ss:Width="120"/>
   <Column ss:Width="130"/>
   <Column ss:Width="120"/>
   <Column ss:Width="120"/>

   <Row ss:Height="30">
    <Cell ss:StyleID="TitleStyle"><Data ss:Type="String">REPORTE DE SATURACIÓN LABORAL - ${monthName.toUpperCase()} ${currentYear}</Data></Cell>
   </Row>
   <Row ss:Height="22">
    <Cell ss:StyleID="HeaderStyle"><Data ss:Type="String">Puesto / Persona</Data></Cell>
    <Cell ss:StyleID="HeaderStyle"><Data ss:Type="String">Horas Jornada</Data></Cell>
    <Cell ss:StyleID="HeaderStyle"><Data ss:Type="String">Horario</Data></Cell>
    <Cell ss:StyleID="HeaderStyle"><Data ss:Type="String">% Descanso</Data></Cell>
    <Cell ss:StyleID="HeaderStyle"><Data ss:Type="String">Capacidad Neta (h)</Data></Cell>
    <Cell ss:StyleID="HeaderStyle"><Data ss:Type="String">Horas Asignadas Mes</Data></Cell>
    <Cell ss:StyleID="HeaderStyle"><Data ss:Type="String">% Saturación Promedio</Data></Cell>
    <Cell ss:StyleID="HeaderStyle"><Data ss:Type="String">Estado de Carga</Data></Cell>
   </Row>`;

    positions.forEach(pos => {
      const netDailyCap = SaturationEngine.calculateNetDailyCapacity(pos);
      const monthlyMetrics = SaturationEngine.calculateMonthlySaturation(pos, tasks, currentYear, currentMonth);

      let styleID = "SatOptimal";
      if (monthlyMetrics.averageSaturation > 120) styleID = "SatCritical";
      else if (monthlyMetrics.averageSaturation > 100) styleID = "SatWarning";
      else if (monthlyMetrics.averageSaturation < 80) styleID = "SatUnder";

      xml += `
   <Row ss:Height="20">
    <Cell><Data ss:Type="String">${pos.title}</Data></Cell>
    <Cell><Data ss:Type="Number">${pos.dailyHours}</Data></Cell>
    <Cell><Data ss:Type="String">${pos.startTime} - ${pos.endTime}</Data></Cell>
    <Cell><Data ss:Type="Number">${pos.restPercentage}</Data></Cell>
    <Cell><Data ss:Type="Number">${netDailyCap.toFixed(2)}</Data></Cell>
    <Cell><Data ss:Type="Number">${monthlyMetrics.totalAssignedHours.toFixed(1)}</Data></Cell>
    <Cell ss:StyleID="${styleID}"><Data ss:Type="String">${monthlyMetrics.averageSaturation.toFixed(1)}%</Data></Cell>
    <Cell ss:StyleID="${styleID}"><Data ss:Type="String">${monthlyMetrics.statusLabel}</Data></Cell>
   </Row>`;
    });

    xml += `
  </Table>
 </Worksheet>

 <Worksheet ss:Name="Detalle de Tareas">
  <Table>
   <Column ss:Width="160"/>
   <Column ss:Width="200"/>
   <Column ss:Width="110"/>
   <Column ss:Width="90"/>
   <Column ss:Width="90"/>
   <Column ss:Width="80"/>
   <Column ss:Width="100"/>
   <Column ss:Width="250"/>

   <Row ss:Height="22">
    <Cell ss:StyleID="HeaderStyle"><Data ss:Type="String">Puesto Asignado</Data></Cell>
    <Cell ss:StyleID="HeaderStyle"><Data ss:Type="String">Tarea</Data></Cell>
    <Cell ss:StyleID="HeaderStyle"><Data ss:Type="String">Categoría</Data></Cell>
    <Cell ss:StyleID="HeaderStyle"><Data ss:Type="String">Fecha Inicio</Data></Cell>
    <Cell ss:StyleID="HeaderStyle"><Data ss:Type="String">Fecha Fin</Data></Cell>
    <Cell ss:StyleID="HeaderStyle"><Data ss:Type="String">Horas/Día</Data></Cell>
    <Cell ss:StyleID="HeaderStyle"><Data ss:Type="String">Estado</Data></Cell>
    <Cell ss:StyleID="HeaderStyle"><Data ss:Type="String">Descripción</Data></Cell>
   </Row>`;

    tasks.forEach(t => {
      const pos = positions.find(p => p.id === t.positionId);
      const posTitle = pos ? pos.title : 'N/A';

      xml += `
   <Row ss:Height="20">
    <Cell><Data ss:Type="String">${posTitle}</Data></Cell>
    <Cell><Data ss:Type="String">${t.title}</Data></Cell>
    <Cell><Data ss:Type="String">${t.category}</Data></Cell>
    <Cell><Data ss:Type="String">${t.startDate}</Data></Cell>
    <Cell><Data ss:Type="String">${t.endDate}</Data></Cell>
    <Cell><Data ss:Type="Number">${t.hoursPerDay}</Data></Cell>
    <Cell><Data ss:Type="String">${t.status || 'En Progreso'}</Data></Cell>
    <Cell><Data ss:Type="String">${t.description || ''}</Data></Cell>
   </Row>`;
    });

    xml += `
  </Table>
 </Worksheet>
</Workbook>`;

    const blob = new Blob([xml], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Capacity_Master_Reporte_${monthName}_${currentYear}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  /**
   * Export JSON Backup
   */
  exportJSONBackup(positions, tasks) {
    const backupData = {
      app: "Capacity Master",
      version: "1.0.0",
      exportedAt: new Date().toISOString(),
      positions,
      tasks
    };

    const jsonStr = JSON.stringify(backupData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Capacity_Master_Backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
