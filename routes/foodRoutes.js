
const express = require("express");

const {
    createFood,
    getAllFoods,
    getFoodById,
    analyzeFood
} = require("../controllers/FoodController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/analyze", protect, analyzeFood);
router.post("/", protect, createFood);
router.get("/", protect, getAllFoods);
router.get("/:id", protect, getFoodById);

module.exports = router;
