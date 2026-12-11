console.log("TEST BACKEND CHANGE");
const UserProfile = require("../models/UserProfile");
const calculateNutritionGoals = require("../backend/utils/nutritionCalculator");
const mongoose = require("mongoose");
const Food = require("../models/Food"); // Aapka updated Food model
const User = require("../models/User"); // User model goals/targets ke liye
const redis = require("../config/redis");
const { generateAIResponse } = require("../services/aiService");

const CACHE_EXPIRATION = 86400 * 7; // 7 Days
console.log("BACKEND FOOD CONTROLLER LOADED - FOOD MODEL");
// 1. Food Analyze karne ka function (Pehle jaisa hi hai)
const analyzeFood = async (req, res) => {
  try {
    const { foodInput, imageBase64 } = req.body;

    if (!foodInput && !imageBase64) {
      return res.status(400).json({ message: "Khane ka naam ya image hona zaroori hai." });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ message: "Server error: GEMINI_API_KEY environment variable missing hai." });
    }

    const cacheKey = foodInput ? `food_analysis:${foodInput.trim().toLowerCase()}` : null;

    if (cacheKey) {
      try {
        if (redis.status === 'ready') {
          const cachedData = await redis.get(cacheKey);
          if (cachedData) {
            return res.json(JSON.parse(cachedData));
          }
        }
      } catch (redisErr) {
        console.warn("⚠️ Redis cache bypass:", redisErr.message);
      }
    }

    const promptText = `
      Analyze this food item and provide its estimated nutritional breakdown.
      Respond strictly in JSON format matching this schema:
      {
        "name": "Identified Dish Name",
        "servingSize": "Estimated Portion (e.g., 1 bowl / 200g)",
        "calories": 350,
        "protein": 12,
        "carbohydrates": 45,
        "fats": 14,
        "category": "snack",
        "summary": "Short 1-2 sentence breakdown."
      }
    `;

    const parts = [];
    if (imageBase64) {
      const mimeMatch = imageBase64.match(/^data:(image\/\w+);base64,/);
      const mimeType = mimeMatch ? mimeMatch[1] : "image/jpeg";
      const cleanData = imageBase64.replace(/^data:image\/\w+;base64,/, "");
      parts.push({ inline_data: { mime_type: mimeType, data: cleanData } });
    }
    if (foodInput) {
      parts.push({ text: `Food item description: ${foodInput}` });
    }
    parts.push({ text: promptText });

    let aiRawResponse;
    try {
      aiRawResponse = await generateAIResponse(apiKey, [{ parts }]);
    } catch (aiError) {
      aiRawResponse = JSON.stringify({
        name: foodInput || "Sample Food",
        servingSize: "1 serving",
        calories: 250,
        protein: 8,
        carbohydrates: 35,
        fats: 9,
        category: "other",
        summary: "Fallback response."
      });
    }

    const cleanJsonText = aiRawResponse.replace(/```json/g, "").replace(/```/g, "").trim();
    const parsedData = JSON.parse(cleanJsonText);

    if (cacheKey && redis.status === 'ready') {
      await redis.setex(cacheKey, CACHE_EXPIRATION, JSON.stringify(parsedData));
    }

    return res.json(parsedData);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// 2. Analyzed food ko database me save karne ke liye (Create Food)
const createFood = async (req, res) => {
  try {
    const {
  name,
  calories,
  protein,
  carbohydrates,
  fats,
  servingSize,
  category
} = req.body;

const allowedCategories = [
  "breakfast",
  "lunch",
  "dinner",
  "snack",
  "fruit",
  "vegetable",
  "beverage",
  "dairy",
  "other"
];

const safeCategory = allowedCategories.includes(
  String(category || "").toLowerCase()
)
  ? String(category).toLowerCase()
  : "other";
    
const userId = req.user?.userId;
console.log("REQ.USER DATA:", req.user);
console.log("USER ID:", req.user?.userId);
 // Auth middleware se user ki ID

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized user." });
    }

    const newFood = new Food({
      userId,
      name,
      calories,
      protein,
      carbohydrates,
      fats,
      servingSize: servingSize || "1 serving",
      category: safeCategory,
      date: new Date()
    });

    await newFood.save();
    return res.status(201).json({ message: "Food saved successfully!", data: newFood });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// 3. Dashboard ke liye Aaj ka Total Summary calculate karna


const getTodaySummary = async (req, res) => {
  try {
    console.log("BACKEND getTodaySummary CALLED");

    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized user."
      });
    }

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    console.log("SUMMARY USER ID:", userId);
console.log("TODAY START:", startOfDay);
console.log("TODAY END:", endOfDay);

const allFoods = await Food.find({ userId });
console.log("ALL USER FOODS:", allFoods);

    const logs = await Food.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          date: {
            $gte: startOfDay,
            $lte: endOfDay
          }
        }
      },
      {
        $group: {
          _id: null,
          consumedCalories: { $sum: "$calories" },
          consumedProtein: { $sum: "$protein" }
        }
      }
    ]);

    const profile = await UserProfile.findOne({ userId });

    if (
      !profile ||
      !profile.age ||
      !profile.height ||
      !profile.weight ||
      !profile.gender
    ) {
      return res.status(400).json({
        message: "Please complete your profile to calculate nutrition goals."
      });
    }

    const goals = calculateNutritionGoals(profile);

    const consumed = logs[0] || {
      consumedCalories: 0,
      consumedProtein: 0
    };

    return res.json({
      calories: {
        target: goals.dailyCalories,
        consumed: consumed.consumedCalories
      },
      protein: {
        target: goals.proteinGoal,
        consumed: consumed.consumedProtein
      },
      water: {
        target: 2.3,
        consumed: 0
      }
    });

  } catch (error) {
    console.error("Dashboard Summary Error:", error);

    return res.status(500).json({
      message: error.message
    });
  }
};


const getAllFoods = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const foods = await Food.find({ userId }).sort({ createdAt: -1 });
    return res.json(foods);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getFoodById = async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) return res.status(404).json({ message: "Food not found" });
    return res.json(food);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  analyzeFood,
  createFood,
  getTodaySummary,
  getAllFoods,
  getFoodById
};// TEST CHANGE 
