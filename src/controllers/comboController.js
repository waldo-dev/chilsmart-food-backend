import * as comboService from "../services/comboService.js";

export const getAllCombos = async (req, res, next) => {
  try {
    const combos = await comboService.getAllCombos(req.query);
    res.json(combos);
  } catch (error) {
    next(error);
  }
};

export const getComboById = async (req, res, next) => {
  try {
    const combo = await comboService.getComboById(req.params.id);
    res.json(combo);
  } catch (error) {
    next(error);
  }
};

export const createCombo = async (req, res, next) => {
  try {
    const combo = await comboService.createCombo(req.body, req.user.id);
    res.status(201).json(combo);
  } catch (error) {
    next(error);
  }
};

export const updateCombo = async (req, res, next) => {
  try {
    const combo = await comboService.updateCombo(req.params.id, req.body, req.user.id);
    res.json(combo);
  } catch (error) {
    next(error);
  }
};

export const deleteCombo = async (req, res, next) => {
  try {
    const result = await comboService.deleteCombo(req.params.id, req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

