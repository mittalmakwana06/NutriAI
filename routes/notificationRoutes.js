
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const PushSubscription = require("../models/PushSubscription");
const NotificationPreference = require("../models/NotificationPreference");
const {
  runNotificationScheduler,
} = require("../controllers/notificationController");
// Save browser push subscription
router.post("/subscribe", protect, async (req, res) => {
  try {
    const userId = req.user?.userId;
    const subscription = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }

    if (
      !subscription?.endpoint ||
      !subscription?.keys?.p256dh ||
      !subscription?.keys?.auth
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid push subscription",
      });
    }

    await PushSubscription.findOneAndUpdate(
      { endpoint: subscription.endpoint },
      {
        userId,
        endpoint: subscription.endpoint,
        keys: {
          p256dh: subscription.keys.p256dh,
          auth: subscription.keys.auth,
        },
      },
      { upsert: true, new: true }
    );

    res.json({
      success: true,
      message: "Notification subscription saved",
    });
  } catch (error) {
    console.error("Subscription Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to save subscription",
    });
  }
});

// Remove browser push subscription
router.delete("/unsubscribe", protect, async (req, res) => {
  try {
    const userId = req.user?.userId;
    const { endpoint } = req.body;

    if (!userId || !endpoint) {
      return res.status(400).json({
        success: false,
        message: "User ID and endpoint are required",
      });
    }

    await PushSubscription.deleteOne({ userId, endpoint });

    res.json({
      success: true,
      message: "Subscription removed",
    });
  } catch (error) {
    console.error("Unsubscribe Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to remove subscription",
    });
  }
});

// Get notification preferences
router.get("/preferences", protect, async (req, res) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }

    let preferences = await NotificationPreference.findOne({ userId });

    if (!preferences) {
      preferences = await NotificationPreference.create({ userId });
    }

    res.json({
      success: true,
      preferences,
    });
  } catch (error) {
    console.error("Get Preferences Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to load preferences",
    });
  }
});

// Update notification preferences
router.put("/preferences", protect, async (req, res) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }

    const {
      waterReminder,
      mealReminders,
      workoutReminder,
      dailySummary,
      timezone,
    } = req.body;

    let preferences = await NotificationPreference.findOne({ userId });

    if (!preferences) {
      preferences = new NotificationPreference({ userId });
    }

    const allowedSections = {
      waterReminder: ["enabled", "intervalHours", "startTime", "endTime"],
      mealReminders: ["enabled", "breakfast", "lunch", "dinner"],
      workoutReminder: ["enabled", "time"],
      dailySummary: ["enabled", "time"],
    };

    const updates = {
      waterReminder,
      mealReminders,
      workoutReminder,
      dailySummary,
    };

    for (const [section, allowedFields] of Object.entries(allowedSections)) {
      const values = updates[section];

      if (values && typeof values === "object" && !Array.isArray(values)) {
        for (const field of allowedFields) {
          if (values[field] !== undefined) {
            preferences[section][field] = values[field];
          }
        }
      }
    }

    if (typeof timezone === "string" && timezone.length <= 100) {
      preferences.timezone = timezone;
    }

    await preferences.save();

    res.json({
      success: true,
      message: "Notification preferences updated",
      preferences,
    });
  } catch (error) {
    console.error("Update Preferences Error:", error);
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});
router.post("/run-scheduler", runNotificationScheduler);
module.exports = router;
