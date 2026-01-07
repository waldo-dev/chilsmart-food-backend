import * as cashSessionService from "../services/cashSessionService.js";

export const getOpenSession = async (req, res, next) => {
  try {
    const session = await cashSessionService.getOpenSession(req.user.id);
    if (!session) {
      return res.json({ message: "No hay sesión abierta", session: null });
    }
    res.json(session);
  } catch (error) {
    next(error);
  }
};

export const openSession = async (req, res, next) => {
  try {
    const { opening_amount } = req.body;
    const session = await cashSessionService.openSession(
      req.user.id,
      opening_amount
    );
    res.status(201).json(session);
  } catch (error) {
    next(error);
  }
};

export const closeSession = async (req, res, next) => {
  try {
    const { closing_amount } = req.body;
    const session = await cashSessionService.closeSession(
      req.params.id,
      req.user.id,
      closing_amount
    );
    res.json(session);
  } catch (error) {
    next(error);
  }
};

export const getSessionById = async (req, res, next) => {
  try {
    const session = await cashSessionService.getSessionById(req.params.id);
    res.json(session);
  } catch (error) {
    next(error);
  }
};

export const getAllSessions = async (req, res, next) => {
  try {
    const sessions = await cashSessionService.getAllSessions(req.query);
    res.json(sessions);
  } catch (error) {
    next(error);
  }
};

