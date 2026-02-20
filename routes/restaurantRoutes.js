import { Router } from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import {createRestaurant,getAllRestaurants,findNearbyRestaurants,getRestaurantById,updateRestaurant,deleteRestaurant,} from "../controllers/restaurantController.js";
import { restaurantUpload } from "../middleware/upload.js";

const router = Router();

router.use(authenticate);

router.post("/restaurants", restaurantUpload.single("coverImage"), createRestaurant);
router.put("/restaurants/:id", restaurantUpload.single("coverImage"), updateRestaurant);

router.get("/restaurants", getAllRestaurants);
router.get("/restaurants/nearby", findNearbyRestaurants);
router.get("/restaurants/:id", getRestaurantById);
router.delete("/restaurants/:id", deleteRestaurant);

export default router;