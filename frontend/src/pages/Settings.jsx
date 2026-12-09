
import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";
import { subscribeToNotifications } from "../services/notificationService";
import { useTranslation } from "react-i18next";

function Settings() {
  const navigate = useNavigate();

  const [unitSystem, setUnitSystem] = useState("metric");
  const [theme, setTheme] = useState("dark");
  const [saveMessage, setSaveMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [pushLoading, setPushLoading] = useState(false);
const { t, i18n } = useTranslation();
const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [preferences, setPreferences] = useState({
    waterReminder: {
      enabled: false,
      intervalHours: 2,
      startTime: "09:00",
      endTime: "21:00",
    },
    mealReminders: {
      enabled: false,
      breakfast: "08:00",
      lunch: "13:00",
      dinner: "20:00",
    },
    workoutReminder: {
      enabled: false,
      time: "18:00",
    },
    dailySummary: {
      enabled: false,
      time: "21:30",
    },
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata",
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [passwordMessage, setPasswordMessage] = useState("");
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isLight = theme === "light";

  const applyTheme = (newTheme) => {
    const root = document.documentElement;

    if (newTheme === "light") {
      root.classList.add("light");
      root.classList.remove("dark");
      document.body.style.backgroundColor = "#f8fafc";
      document.body.style.color = "#0f172a";
    } else {
      root.classList.add("dark");
      root.classList.remove("light");
      document.body.style.backgroundColor = "#020617";
      document.body.style.color = "#f8fafc";
    }
  };

  useEffect(() => {
    const savedSettings = JSON.parse(
      localStorage.getItem("appSettings") || "{}"
    );

    setUnitSystem(savedSettings.unitSystem || "metric");

    const currentTheme = "dark";
    setTheme(currentTheme);
    applyTheme(currentTheme);

    const fetchPreferences = async () => {
      try {
        const response = await API.get("/notifications/preferences", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.data?.preferences) {
          setPreferences((prev) => ({
            ...prev,
            ...response.data.preferences,
          }));
        }
      } catch (error) {
        console.error("Notification preferences error:", error);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchPreferences();
    } else {
      setLoading(false);
    }
  }, []);

  const handleThemeChange = (e) => {
    const selectedTheme = e.target.value;
    setTheme(selectedTheme);
    applyTheme(selectedTheme);
  };

  const updatePreference = (section, field, value) => {
    setPreferences((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();

    try {
      localStorage.setItem(
        "appSettings",
        JSON.stringify({ unitSystem, theme })
      );

      await API.put(
        "/notifications/preferences",
        preferences,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setSaveMessage("Settings saved successfully!");
navigate("/dashboard");
    } catch (error) {
      console.error("Settings save error:", error);
      setSaveMessage(
        error.response?.data?.message || "Could not save settings."
      );
    }

    setTimeout(() => setSaveMessage(""), 3000);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (
      !passwordData.currentPassword ||
      !passwordData.newPassword ||
      !passwordData.confirmPassword
    ) {
      setPasswordMessage("Please fill in all password fields.");
      return;
    }
    if (passwordData.newPassword.length < 8) {
      setPasswordMessage("Password must be at least 8 characters long.");
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordMessage("New password and confirm password do not match.");
      return;
    }

    try {
      const response = await API.put(
        "/users/change-password",
        {
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setPasswordMessage(response.data.message);

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      setPasswordMessage(
        error.response?.data?.message || "Password change failed."
      );
    }
  };


  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your account? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      await API.delete("/users/delete-account", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      alert("Your account has been deleted successfully.");

      navigate("/login");
    } catch (error) {
      alert(
        error.response?.data?.message || "Account deletion failed."
      );
    }
  };

  const handleEnablePush = async () => {
    try {
      setPushLoading(true);
      await subscribeToNotifications();
      setSaveMessage("Browser notifications enabled successfully!");
    } catch (error) {
      console.error("Push notification error:", error);
      setSaveMessage(error.message || "Could not enable notifications.");
    } finally {
      setPushLoading(false);
      setTimeout(() => setSaveMessage(""), 4000);
    }
  };

  const handleClearData = () => {
    if (window.confirm("Are you sure you want to clear app preferences?")) {
      localStorage.removeItem("appSettings");
      setUnitSystem("metric");
      setTheme("dark");
      applyTheme("dark");
      setSaveMessage("App preferences reset successfully!");
    }
  };

  const inputClass = `w-full border rounded-xl px-4 py-3 text-sm outline-none ${isLight
    ? "bg-slate-50 border-slate-300 text-slate-900"
    : "bg-slate-950 border-slate-800 text-slate-100"
    }`;

  const sectionClass = `border rounded-2xl p-4 sm:p-5 space-y-4 ${isLight ? "border-slate-200" : "border-slate-800"
    }`;

  const textClass = isLight ? "text-slate-700" : "text-slate-300";

  const Toggle = ({ label, checked, onChange }) => (
    <label className="flex items-center justify-between gap-3 cursor-pointer">
      <span className={`text-sm font-medium ${textClass}`}>{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-5 h-5 accent-emerald-500 cursor-pointer"
      />
    </label>
  );

  return (
  <div
    className={`min-h-screen p-4 sm:p-8 flex flex-col items-center ${
      isLight
        ? "bg-slate-100 text-slate-900"
        : "bg-slate-950 text-slate-100"
    }`}
  >
    <div className="w-full max-w-2xl mb-6 flex items-center justify-between">
      <Link
        to="/dashboard"
        className={`text-xs font-semibold px-4 py-2.5 rounded-xl border ${
          isLight
            ? "bg-white text-slate-700 border-slate-300"
            : "bg-slate-900 text-slate-300 border-slate-800"
        }`}
      >
        ← Back to Dashboard
      </Link>

      <span className="text-xs font-semibold uppercase tracking-widest text-emerald-500">
        Preferences
      </span>
    </div>

    <div
      className={`w-full max-w-2xl border rounded-3xl p-6 sm:p-8 shadow-2xl ${
        isLight
          ? "bg-white border-slate-200"
          : "bg-slate-900/80 border-slate-800"
      }`}
    >
      <h2 className="text-2xl text-slate-500">⚙️ App Settings</h2>

      <p className="text-xs mt-1 mb-6 text-slate-500">
        Manage your preferences and health reminders.
      </p>

      {saveMessage && (
        <div className="mb-5 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-500 text-xs text-center">
          {saveMessage}
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="space-y-6">

        {/* Account Settings */}
        <div className={sectionClass}>
          <h3 className="font-bold">👤 Account Settings</h3>

          {!showPasswordForm ? (
            <button
              type="button"
              onClick={() => setShowPasswordForm(true)}
              className="w-full bg-blue-500 hover:bg-blue-400 text-white font-semibold py-3 rounded-xl text-sm"
            >
              Change Password
            </button>
          ) : (
            <>
              <h4 className={`text-sm font-semibold ${textClass}`}>
                Change Password
              </h4>

              <div>
                <label className={`block text-xs mb-2 ${textClass}`}>
                  Email Address
                </label>
                <input
                  type="email"
                  value={user.email || ""}
                  readOnly
                  className={`${inputClass} opacity-70 cursor-not-allowed`}
                />
              </div>

              {["current", "new", "confirm"].map((field) => {
                const labels = {
                  current: "Current Password",
                  new: "New Password",
                  confirm: "Confirm New Password",
                };

                const keys = {
                  current: "currentPassword",
                  new: "newPassword",
                  confirm: "confirmPassword",
                };

                return (
                  <div key={field}>
                    <label className={`block text-xs mb-2 ${textClass}`}>
                      {labels[field]}
                    </label>

                    <div className="relative">
                      <input
                        type={showPasswords[field] ? "text" : "password"}
                        value={passwordData[keys[field]]}
                        onChange={(e) =>
                          setPasswordData((prev) => ({
                            ...prev,
                            [keys[field]]: e.target.value,
                          }))
                        }
                        className={inputClass}
                        placeholder={`Enter ${labels[field].toLowerCase()}`}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowPasswords((prev) => ({
                            ...prev,
                            [field]: !prev[field],
                          }))
                        }
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                      >
                        {showPasswords[field] ? "🙈" : "👁️"}
                      </button>
                    </div>
                  </div>
                );
              })}

              {passwordMessage && (
                <p className="text-xs text-emerald-500">
                  {passwordMessage}
                </p>
              )}

              <button
                type="button"
                onClick={handleChangePassword}
                className="w-full bg-blue-500 hover:bg-blue-400 text-white font-semibold py-3 rounded-xl text-sm"
              >
                Update Password
              </button>

              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="w-full bg-slate-700 hover:bg-slate-600 text-white font-semibold py-3 rounded-xl text-sm"
              >
                Cancel
              </button>
            </>
          )}
        </div>

        {/* Privacy & Security */}
        <div className={sectionClass}>
          <h3 className={`font-bold ${textClass}`}>
            🔒 Privacy & Security
          </h3>

          <Link
            to="/privacy-policy"
            className={`block p-3 rounded-xl ${textClass} hover:bg-slate-700/30`}
          >
            📄 Privacy Policy
          </Link>

          <Link
            to="/terms-conditions"
            className={`block p-3 rounded-xl ${textClass} hover:bg-slate-700/30`}
          >
            📋 Terms & Conditions
          </Link>
        </div>

        {/* Help & Support */}
        <div className={sectionClass}>
          <h3 className={`font-bold ${textClass}`}>
            🆘 Help & Support
          </h3>

          <a
            href="mailto:makwanamittu09@gmail.com?subject=NutriAI%20Support"
            className={`block p-3 rounded-xl ${textClass} hover:bg-slate-700/30`}
          >
            📩 Contact Support
          </a>

          <a
            href="mailto:makwanamittu09@gmail.com?subject=Report%20a%20Problem"
            className={`block p-3 rounded-xl ${textClass} hover:bg-slate-700/30`}
          >
            ⚠️ Report a Problem
          </a>

          <div className={`p-3 ${textClass}`}>
            <h4 className="font-semibold mb-2">❓ FAQs</h4>

            <details className="mb-3">
              <summary className="cursor-pointer">
                What is NutriAI?
              </summary>
              <p className="text-sm mt-2">
                NutriAI helps you track food, nutrition, fitness and health goals.
              </p>
            </details>

            <details className="mb-3">
              <summary className="cursor-pointer">
                How can I track my food?
              </summary>
              <p className="text-sm mt-2">
                Use Food Analysis to analyze and track your food intake.
              </p>
            </details>

            <details>
              <summary className="cursor-pointer">
                Can I delete my account?
              </summary>
              <p className="text-sm mt-2">
                Yes, you can delete your account from Account Settings.
              </p>
            </details>
          </div>

          <div className={`p-3 ${textClass}`}>
            <h4 className="font-semibold">ℹ️ About NutriAI</h4>
            <p className="text-sm mt-2">
              NutriAI is your personal health and fitness companion
              for food tracking, nutrition insights and exercise recommendations.
            </p>
            <p className="text-xs mt-2 opacity-70">
              Version 1.0.0
            </p>
          </div>
        </div>

        {/* Notification Settings */}
        <div className={sectionClass}>
          <div>
            <h3 className="font-bold">🔔 Notifications & Reminders</h3>
            <p className="text-xs text-slate-500 mt-1">
              Choose when NutriAI should remind you.
            </p>
          </div>

          <button
            type="button"
            onClick={handleEnablePush}
            disabled={pushLoading}
            className="w-full bg-blue-500/10 border border-blue-500/30 text-blue-500 font-semibold py-3 rounded-xl text-sm disabled:opacity-50"
          >
            {pushLoading ? "Enabling..." : "Enable Browser Push Notifications"}
          </button>

          <p className="text-xs text-slate-500">
            Allow notifications in your browser when permission is requested.
          </p>

          <div className="border-t border-slate-700/30 pt-4 space-y-4">
            <Toggle
              label="💧 Water Reminder"
              checked={preferences.waterReminder.enabled}
              onChange={(v) => updatePreference("waterReminder", "enabled", v)}
            />

            {preferences.waterReminder.enabled && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block text-xs mb-2 ${textClass}`}>
                    Every
                  </label>
                  <select
                    className={inputClass}
                    value={preferences.waterReminder.intervalHours}
                    onChange={(e) =>
                      updatePreference("waterReminder", "intervalHours", Number(e.target.value))
                    }
                  >
                    <option value={1}>1 hour</option>
                    <option value={2}>2 hours</option>
                    <option value={3}>3 hours</option>
                    <option value={4}>4 hours</option>
                  </select>
                </div>

                <div>
                  <label className={`block text-xs mb-2 ${textClass}`}>
                    Start Time
                  </label>
                  <input
                    type="time"
                    className={inputClass}
                    value={preferences.waterReminder.startTime}
                    onChange={(e) =>
                      updatePreference("waterReminder", "startTime", e.target.value)
                    }
                  />
                </div>

                <div>
                  <label className={`block text-xs mb-2 ${textClass}`}>
                    End Time
                  </label>
                  <input
                    type="time"
                    className={inputClass}
                    value={preferences.waterReminder.endTime}
                    onChange={(e) =>
                      updatePreference("waterReminder", "endTime", e.target.value)
                    }
                  />
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-slate-700/30 pt-4 space-y-4">
            <Toggle
              label="🍽️ Meal Reminders"
              checked={preferences.mealReminders.enabled}
              onChange={(v) => updatePreference("mealReminders", "enabled", v)}
            />

            {preferences.mealReminders.enabled && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {["breakfast", "lunch", "dinner"].map((meal) => (
                  <div key={meal}>
                    <label className={`block text-xs mb-2 capitalize ${textClass}`}>
                      {meal}
                    </label>
                    <input
                      type="time"
                      className={inputClass}
                      value={preferences.mealReminders[meal]}
                      onChange={(e) =>
                        updatePreference("mealReminders", meal, e.target.value)
                      }
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-slate-700/30 pt-4 space-y-4">
            <Toggle
              label="💪 Workout Reminder"
              checked={preferences.workoutReminder.enabled}
              onChange={(v) => updatePreference("workoutReminder", "enabled", v)}
            />

            {preferences.workoutReminder.enabled && (
              <input
                type="time"
                className={inputClass}
                value={preferences.workoutReminder.time}
                onChange={(e) =>
                  updatePreference("workoutReminder", "time", e.target.value)
                }
              />
            )}
          </div>

          <div className="border-t border-slate-700/30 pt-4 space-y-4">
            <Toggle
              label="🥗 Daily Nutrition Summary"
              checked={preferences.dailySummary.enabled}
              onChange={(v) => updatePreference("dailySummary", "enabled", v)}
            />

            {preferences.dailySummary.enabled && (
              <input
                type="time"
                className={inputClass}
                value={preferences.dailySummary.time}
                onChange={(e) =>
                  updatePreference("dailySummary", "time", e.target.value)
                }
              />
            )}
          </div>
        </div>

        {/* Save Settings */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-xl transition text-sm disabled:opacity-50"
        >
          {loading ? "Loading Settings..." : "Save Settings"}
        </button>

        {/* Delete Account */}
        <button
          type="button"
          onClick={handleDeleteAccount}
          className="w-full bg-red-600 hover:bg-red-500 text-white font-semibold py-3 rounded-xl text-sm"
        >
          Delete Account
        </button>

      </form>
    </div>
  </div>
);
}

export default Settings;
