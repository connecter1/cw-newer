import fs from "fs";
import Restaurant from "../models/Restaurant.js";
import {createRestaurantSchema, updateRestaurantSchema, nearbySearchSchema,} from "../validators/restaurantValidator.js";
import { Op, fn, where, col } from "sequelize";

function joiErrorToDetails(error) {
  return error.details;
}

export async function createRestaurant(req, res) {
  try {
    const { error, value } = createRestaurantSchema.validate(req.body, {
      abortEarly: false,
    });
    if (error) {
      return res.status(400).json({
        success: false,
        error: "validation Error",
        details: joiErrorToDetails(error),
      });
    }
    const coverImage = req.file ? req.file.path : null;

    const created = await Restaurant.create({ ...value, coverImage });

    return res.status(201).json({
      success: true,
      message: "restaurant created successfully",
      data: created,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: "internal server error",
      message: err.message,
    });
  }
}

export async function getAllRestaurants(req, res) {
  try {
    const page = Math.max(parseInt(req.query.page || "1", 10), 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit || "10", 10), 1),
      100,
    );
    const offset = (page - 1) * limit;

    const where = {};
    if (req.query.cuisine_type) where.cuisine_type = req.query.cuisine_type;
    if (req.query.price_range) where.price_range = req.query.price_range;

    const { rows, count } = await Restaurant.findAndCountAll({
      where,
      limit,
      offset,
      order: [["id", "DESC"]],
    });

    return res.json({
      success: true,
      count: rows.length,
      total: count,
      page,
      totalPages: Math.ceil(count / limit),
      data: rows,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: "internal server error",
      message: err.message,
    });
  }
}

export async function findNearbyRestaurants(req, res) {
  try {
    const { error, value } = nearbySearchSchema.validate(req.query, {
      abortEarly: false,
      convert: true,
    });

    if (error) {
      return res.status(400).json({
        success: false,
        error: "validation Error",
        details: joiErrorToDetails(error),
      });
    }

    const {
      latitude,
      longitude,
      radius: radiusMetres,
      limit,
      cuisine_type,
      min_rating,
    } = value;

    const distanceCalc = fn(
      "ST_Distance_Sphere",
      col("location"),
      fn("POINT", longitude, latitude),
    );

    const andWhere = [
      { is_open: true },
      where(distanceCalc, Op.lte, radiusMetres),
    ];

    if (cuisine_type) andWhere.push({ cuisine_type });
    if (typeof min_rating === "number")
      andWhere.push({ rating: { [Op.gte]: min_rating } });

    const data = await Restaurant.findAll({
      attributes: {
        include: [[distanceCalc, "distanceMetres"]],
      },
      where: { [Op.and]: andWhere },
      order: [[distanceCalc, "ASC"]],
      limit,
    });

    return res.json({
      success: true,
      count: data.length,
      search_location: { latitude, longitude },
      radiusMetres,
      data,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: "internal server error",
      message: err.message,
    });
  }
}

export async function getRestaurantById(req, res) {
  try {
    const id = Number(req.params.id);
    const restaurant = await Restaurant.findByPk(id);
    if (!restaurant)
      return res
        .status(404)
        .json({ success: false, error: "Restaurant not found" });

    return res.json({ success: true, data: restaurant });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: "Internal server error",
      message: err.message,
    });
  }
}

export async function updateRestaurant(req, res) {
  try {
    const id = Number(req.params.id);
    if (id <= 0) {
      return res.status(400).json({
        success: false,
        error: "validation Error",
        details: [{ field: "id", message: "id must be a positive integer" }],
      });
    }

    const { error, value } = updateRestaurantSchema.validate(req.body, {
      abortEarly: false,
    });
    if (error) {
      return res.status(400).json({
        success: false,
        error: "validation Error",
        details: joiErrorToDetails(error),
      });
    }

    const restaurant = await Restaurant.findByPk(id);
    if (!restaurant)
      return res
        .status(404)
        .json({ success: false, error: "restaurant not found" });
    try {
      fs.unlinkSync(restaurant.coverImage);
    } catch (e) {
      console.warn("сould not delete:", e.message);
    }

    const updatePayload = { ...value };
    if (req.file) {
      updatePayload.coverImage = req.file.path;
    }

    await restaurant.update(updatePayload);

    return res.json({
      success: true,
      message: "restaurant updated successfully",
      data: restaurant,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: "internal server error",
      message: err.message,
    });
  }
}

export async function deleteRestaurant(req, res) {
  try {
    const id = Number(req.params.id);
    const restaurant = await Restaurant.findByPk(id);
    if (!restaurant)
      return res
        .status(404)
        .json({ success: false, error: "restaurant not found" });
    await restaurant.update({ is_open: false, coverImage: null });

    return res.json({
      success: true,
      message: "restaurant deleted successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: "internal server error",
      message: err.message,
    });
  }
}
