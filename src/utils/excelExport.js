import ExcelJS from "exceljs";

export const exportSalesToExcel = async (sales, filename = "ventas") => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Ventas");

  // Encabezados
  worksheet.columns = [
    { header: "ID", key: "id", width: 36 },
    { header: "Fecha", key: "date", width: 20 },
    { header: "Evento", key: "event", width: 30 },
    { header: "Cliente", key: "customer", width: 30 },
    { header: "Subtotal", key: "subtotal", width: 15 },
    { header: "Descuento", key: "discount", width: 15 },
    { header: "Total", key: "total", width: 15 },
    { header: "Método Pago", key: "paymentMethod", width: 20 },
    { header: "Estado", key: "status", width: 15 },
  ];

  // Estilo de encabezados
  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFE0E0E0" },
  };

  // Datos
  sales.forEach((sale) => {
    const paymentMethods = sale.payments
      ?.map((p) => `${p.method}: $${p.amount}`)
      .join(", ") || "N/A";

    worksheet.addRow({
      id: sale.id,
      date: sale.created_at.toLocaleString("es-ES"),
      event: sale.event?.name || "N/A",
      customer: sale.customer?.name || "N/A",
      subtotal: parseFloat(sale.subtotal).toFixed(2),
      discount: parseFloat(sale.discount_amount).toFixed(2),
      total: parseFloat(sale.total).toFixed(2),
      paymentMethod: paymentMethods,
      status: sale.status,
    });
  });

  // Formato de números
  worksheet.getColumn("subtotal").numFmt = "#,##0.00";
  worksheet.getColumn("discount").numFmt = "#,##0.00";
  worksheet.getColumn("total").numFmt = "#,##0.00";

  return workbook;
};

export const exportReportToExcel = async (reportData, filename = "reporte") => {
  const workbook = new ExcelJS.Workbook();

  // Hoja 1: Resumen
  const summarySheet = workbook.addWorksheet("Resumen");
  summarySheet.addRow(["REPORTE DE VENTAS"]);
  summarySheet.addRow([
    `Período: ${reportData.period.dateFrom} - ${reportData.period.dateTo}`,
  ]);
  summarySheet.addRow([]);

  summarySheet.addRow(["TICKET PROMEDIO"]);
  summarySheet.addRow([
    "Total Ventas",
    "Total Monto",
    "Ticket Promedio",
    "Ticket Mínimo",
    "Ticket Máximo",
  ]);
  summarySheet.addRow([
    reportData.averageTicket.totalSales,
    reportData.averageTicket.totalAmount,
    reportData.averageTicket.averageTicket,
    reportData.averageTicket.minTicket,
    reportData.averageTicket.maxTicket,
  ]);
  summarySheet.addRow([]);

  // Hoja 2: Ventas por día
  const dailySheet = workbook.addWorksheet("Ventas por Día");
  dailySheet.columns = [
    { header: "Fecha", key: "date", width: 15 },
    { header: "Total Ventas", key: "totalSales", width: 15 },
    { header: "Total Monto", key: "totalAmount", width: 15 },
    { header: "Ticket Promedio", key: "averageTicket", width: 15 },
  ];

  dailySheet.getRow(1).font = { bold: true };
  reportData.salesByDay.forEach((day) => {
    dailySheet.addRow({
      date: day.date,
      totalSales: day.totalSales,
      totalAmount: day.totalAmount.toFixed(2),
      averageTicket: day.averageTicket.toFixed(2),
    });
  });

  // Hoja 3: Productos más vendidos
  const productsSheet = workbook.addWorksheet("Productos");
  productsSheet.columns = [
    { header: "Producto", key: "name", width: 30 },
    { header: "Tipo", key: "type", width: 15 },
    { header: "Cantidad", key: "quantity", width: 15 },
    { header: "Ingresos", key: "revenue", width: 15 },
  ];

  productsSheet.getRow(1).font = { bold: true };
  reportData.salesByProduct.forEach((product) => {
    productsSheet.addRow({
      name: product.name,
      type: product.type === "product" ? "Producto" : "Combo",
      quantity: product.totalQuantity,
      revenue: product.totalRevenue.toFixed(2),
    });
  });

  // Hoja 4: Métodos de pago
  const paymentsSheet = workbook.addWorksheet("Métodos de Pago");
  paymentsSheet.columns = [
    { header: "Método", key: "method", width: 20 },
    { header: "Cantidad", key: "count", width: 15 },
    { header: "Total", key: "total", width: 15 },
  ];

  paymentsSheet.getRow(1).font = { bold: true };
  reportData.paymentsByMethod.forEach((method) => {
    paymentsSheet.addRow({
      method: method.method.toUpperCase(),
      count: method.count,
      total: method.totalAmount.toFixed(2),
    });
  });

  return workbook;
};

