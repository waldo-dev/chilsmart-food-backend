import * as posService from "../services/posService.js";
import { generateKitchenTicketText } from "../utils/kitchenTicket.js";

export const createSale = async (req, res, next) => {
  try {
    const sale = await posService.createSale(req.body, req.user.id);
    res.status(201).json(sale);
  } catch (error) {
    next(error);
  }
};

export const getSaleById = async (req, res, next) => {
  try {
    const sale = await posService.getSaleById(req.params.id);
    res.json(sale);
  } catch (error) {
    next(error);
  }
};

export const cancelSale = async (req, res, next) => {
  try {
    const sale = await posService.cancelSale(req.params.id, req.user.id);
    res.json(sale);
  } catch (error) {
    next(error);
  }
};

export const getTodaySales = async (req, res, next) => {
  try {
    const sales = await posService.getTodaySales(req.user.id);
    res.json(sales);
  } catch (error) {
    next(error);
  }
};

export const getKitchenTicket = async (req, res, next) => {
  try {
    const sale = await posService.getSaleById(req.params.id);
    const ticketText = generateKitchenTicketText(sale);
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.send(ticketText);
  } catch (error) {
    next(error);
  }
};

