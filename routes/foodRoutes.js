
const express = require("express");

const {
    createFood,
    getAllFoods,
    getFoodById,
    analyzeFood,
    getTodaySummary
} = require("../controllers/FoodController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Food Analysis
router.post("/analyze", authMiddleware, analyzeFood);

// Create Food
router.post("/", authMiddleware, createFood);

// Get All Foods
router.get("/", authMiddleware, getAllFoods);

// Today's Summary
router.get("/today-summary", authMiddleware, getTodaySummary);

// Get Food By ID
router.get("/:id", authMiddleware, getFoodById);

module.exports = router;
