// Utilidad para generar comandas de cocina
// Puede ser extendida para generar PDF con librerías como pdfkit o puppeteer

export const formatKitchenTicket = (sale) => {
  const ticket = sale.kitchenTickets?.[0];
  const ticketNumber = ticket?.number || "N/A";

  const items = sale.items.map((item) => {
    const productName = item.product?.name || item.combo?.name || "N/A";
    return {
      name: productName,
      quantity: item.quantity,
      notes: item.notes || sale.notes || "",
    };
  });

  return {
    ticketNumber,
    saleId: sale.id,
    date: sale.created_at.toLocaleString("es-ES"),
    items,
    notes: sale.notes,
    customer: sale.customer?.name || "Cliente general",
  };
};

export const generateKitchenTicketText = (sale) => {
  const ticket = formatKitchenTicket(sale);
  let text = `
================================
    COMANDA #${ticket.ticketNumber}
================================
Fecha: ${ticket.date}
Cliente: ${ticket.customer}
Venta ID: ${ticket.saleId.substring(0, 8)}
--------------------------------
`;

  ticket.items.forEach((item) => {
    text += `${item.quantity}x ${item.name}\n`;
    if (item.notes) {
      text += `   Nota: ${item.notes}\n`;
    }
  });

  if (ticket.notes) {
    text += `\nNotas generales: ${ticket.notes}\n`;
  }

  text += `
================================
`;

  return text;
};

