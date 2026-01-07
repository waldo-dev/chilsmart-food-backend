import * as productService from "../services/productService.js";

// Categorías
export const getAllCategories = async (req, res, next) => {
  try {
    const categories = await productService.getAllCategories();
    res.json(categories);
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const category = await productService.createCategory(req.body, req.user.id);
    res.status(201).json(category);
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const category = await productService.updateCategory(
      req.params.id,
      req.body,
      req.user.id
    );
    res.json(category);
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const result = await productService.deleteCategory(req.params.id, req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

// Productos
export const getAllProducts = async (req, res, next) => {
  try {
    const products = await productService.getAllProducts(req.query);
    res.json(products);
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const product = await productService.getProductById(req.params.id);
    res.json(product);
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const product = await productService.createProduct(req.body, req.user.id);
    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await productService.updateProduct(
      req.params.id,
      req.body,
      req.user.id
    );
    res.json(product);
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const result = await productService.deleteProduct(req.params.id, req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

// Precios por evento
export const setProductEventPrice = async (req, res, next) => {
  try {
    const { productId, eventId, price } = req.body;
    const eventPrice = await productService.setProductEventPrice(
      productId,
      eventId,
      price,
      req.user.id
    );
    res.json(eventPrice);
  } catch (error) {
    next(error);
  }
};

export const getProductPriceForEvent = async (req, res, next) => {
  try {
    const { productId, eventId } = req.query;
    const price = await productService.getProductPriceForEvent(productId, eventId);
    res.json({ price });
  } catch (error) {
    next(error);
  }
};

