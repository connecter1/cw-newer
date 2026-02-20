import fs from "fs";
import Product from "../models/Product.js";
import Restaurant from "../models/Restaurant.js";
import { createProductSchema, updateProductSchema} from "../validators/productValidator.js";

export const createProduct = async (req, res, next) => {
  try {
    const restaurantId = req.params.restaurantId;

    const restaurant = await Restaurant.findByPk(restaurantId);
    if (!restaurant) {
      return res
        .status(404)
        .json({ success: false, error: "restaurant not found" });
    }

    const { error, value } = createProductSchema.validate(req.body, {
      abortEarly: false,
    });
    if (error) {
      return res.status(400).json({
        success: false,
        error: "validation error",
        details: error.details.map((d) => d.message),
      });
    }
    const images = req.files.map((f) => f.path);

    const product = await Product.create({ ...value, restaurantId, images });

    return res.status(201).json({
      success: true,
      message: "product created successfully",
      data: product,
    });
  } catch (err) {
    next(err);
  }
};

export const getProductsByRestaurant = async (req, res, next) => {
  try {
    const restaurantId = req.params.restaurantId;

    const restaurant = await Restaurant.findByPk(restaurantId);
    if (!restaurant) {
      return res
        .status(404)
        .json({ success: false, error: "restaurant not found" });
    }

    const products = await Product.findAll({
      where: { restaurantId },
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (err) {
    next(err);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const restaurantId = req.params.restaurantId;
    const productId = req.params.productId;

    const product = await Product.findOne({
      where: { id: productId, restaurantId },
    });

    if (!product) {
      return res
        .status(404)
        .json({ success: false, error: "Product not found" });
    }

    return res.status(200).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const restaurantId = req.params.restaurantId;
    const productId = req.params.productId;

    const product = await Product.findOne({
      where: { id: productId, restaurantId },
    });

    if (!product) {
      return res
        .status(404)
        .json({ success: false, error: "Product not found" });
    }

    const { error, value } = updateProductSchema.validate(req.body, {
      abortEarly: false,
    });
    if (error) {
      return res.status(400).json({
        success: false,
        error: "Validation error",
        details: error.details.map((d) => d.message),
      });
    }

    let images = product.images;

    (product.images).forEach((filePath) => {
      try {
        fs.unlinkSync(filePath);
      } catch (e) {
        console.error(e.message);
      }
    });

    images = (req.files).map((f) => f.path);

    await product.update({ ...value, images });

    return res.status(200).json({
      success: true,
      message: "product updated successfully",
      data: product,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const restaurantId = req.params.restaurantId;
    const productId = req.params.productId;

    const product = await Product.findOne({
      where: { id: productId, restaurantId },
    });

    if (!product) {
      return res
        .status(404)
        .json({ success: false, error: "product not found" });
    }

    await product.destroy();

    return res.status(200).json({
      success: true,
      message: "product deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};
