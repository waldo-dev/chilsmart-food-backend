import * as reportService from "../services/reportService.js";
import { exportSalesToExcel, exportReportToExcel } from "../utils/excelExport.js";

export const getSalesByDay = async (req, res, next) => {
  try {
    const { dateFrom, dateTo } = req.query;
    const sales = await reportService.getSalesByDay(dateFrom, dateTo);
    res.json(sales);
  } catch (error) {
    next(error);
  }
};

export const getSalesByEvent = async (req, res, next) => {
  try {
    const { eventId } = req.query;
    const sales = await reportService.getSalesByEvent(eventId);
    res.json(sales);
  } catch (error) {
    next(error);
  }
};

export const getSalesByProduct = async (req, res, next) => {
  try {
    const { dateFrom, dateTo, eventId } = req.query;
    const sales = await reportService.getSalesByProduct(dateFrom, dateTo, eventId);
    res.json(sales);
  } catch (error) {
    next(error);
  }
};

export const getPaymentsByMethod = async (req, res, next) => {
  try {
    const { dateFrom, dateTo, eventId } = req.query;
    const payments = await reportService.getPaymentsByMethod(dateFrom, dateTo, eventId);
    res.json(payments);
  } catch (error) {
    next(error);
  }
};

export const getAverageTicket = async (req, res, next) => {
  try {
    const { dateFrom, dateTo, eventId } = req.query;
    const stats = await reportService.getAverageTicket(dateFrom, dateTo, eventId);
    res.json(stats);
  } catch (error) {
    next(error);
  }
};

export const getGeneralReport = async (req, res, next) => {
  try {
    const { dateFrom, dateTo, eventId } = req.query;
    const report = await reportService.getGeneralReport(dateFrom, dateTo, eventId);
    res.json(report);
  } catch (error) {
    next(error);
  }
};

export const exportReport = async (req, res, next) => {
  try {
    const { dateFrom, dateTo, eventId } = req.query;
    const report = await reportService.getGeneralReport(dateFrom, dateTo, eventId);

    const workbook = await exportReportToExcel(report);

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=reporte_${dateFrom}_${dateTo}.xlsx`
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    next(error);
  }
};

