
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./Dashboard.css";
import { useTranslation } from "react-i18next";
import { API_BASE_URL } from "../services/api";

function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [summary, setSummary] = useState(null);
  const [foods, setFoods] = useState([]);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const { t } = useTranslation();
  const [foodLoading, setFoodLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = JSON.parse(localStorage.getItem("user") || "{}");
    setUser(savedUser);

    if (!token) {
      navigate("/login");
      return;
    }

    // Today's nutrition summary
   fetch(`${API_BASE_URL}/foods/today-summary`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(await res.text());
        }
        return res.json();
      })
      .then((data) => setSummary(data))
      .catch((err) => {
        console.error("Summary fetch error:", err);
        setSummary({
          calories: { target: 1820, consumed: 0 },
          protein: { target: 104, consumed: 0 },
          water: { target: 2.3, consumed: 0 },
        });
      });

    // Fetch saved foods
   fetch(`${API_BASE_URL}/foods`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(await res.text());
        }
        return res.json();
      })
      .then(data => {
        const foodList = Array.isArray(data) ? data : data.foods || [];

        console.log("Fetched Food List:", foodList);

        setFoods(foodList.map(food => ({
          ...food,
          name: food.foodName || food.name,
          date: food.loggedAt || food.date || food.createdAt,
          carbohydrates: food.carbs ?? food.carbohydrates,
          fats: food.fat ?? food.fats,
          servingSize: food.portionSize || food.servingSize
        })));
      })
      .catch((err) => {
        console.error("Food list fetch error:", err);
        setFoods([]);
      })
      .finally(() => setFoodLoading(false));
  }, [navigate]);

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  // const caloriesGoal =
  //   profile?.dailyCalories ||
  //   profile?.targetCalories ||
  //   (profile?.weight ? Math.round(profile.weight * 28) : 2000);

  // const proteinGoal =
  //   profile?.proteinGoal ||
  //   (profile?.weight ? Math.round(profile.weight * 1.6) : 112);

  // const waterIntake =
  //   profile?.waterIntake ||
  //   (profile?.weight ? (profile.weight * 0.035).toFixed(1) : 2.5);

  // // Filter only today's foods
  // const todayFoods = foods.filter((food) => {
  //   const foodDate = new Date(food.date || food.createdAt);

  //   return (
  //     !isNaN(foodDate.getTime()) &&
  //     foodDate.toDateString() === new Date().toDateString()
  //   );
  // });

  // // Today's food totals
  // const totalCalories = todayFoods.reduce(
  //   (total, food) => total + Number(food.calories || 0),
  //   0
  // );

  // const totalProtein = todayFoods.reduce(
  //   (total, food) => total + Number(food.protein || 0),
  //   0
  // );
const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9
};

const CALORIE_ADJUSTMENTS = {
  weight_loss: 0.85,
  weight_gain: 1.1,
  muscle_gain: 1.08,
  maintain_weight: 1,
  general_fitness: 1
};

const PROTEIN_MULTIPLIERS = {
  weight_loss: 1.8,
  weight_gain: 1.6,
  muscle_gain: 2.0,
  maintain_weight: 1.4,
  general_fitness: 1.2
};

const calculateNutritionGoals = (profile) => {
  const { age, gender, height, weight, activityLevel, fitnessGoal } = profile || {};

  if (!age || !height || !weight || !gender) {
    throw new Error("Age, gender, height and weight are required.");
  }

  // Inputs: weight in kg, height in cm
  const ageYears = Number(age);
  const weightKg = Number(weight);
  const heightCm = Number(height);

  if (
    !Number.isFinite(ageYears) ||
    !Number.isFinite(weightKg) ||
    !Number.isFinite(heightCm) ||
    ageYears <= 0 ||
    weightKg <= 0 ||
    heightCm <= 0
  ) {
    throw new Error("Age, weight and height must be positive numbers.");
  }

  const normalizedGender = String(gender).toLowerCase();
  if (!["male", "female"].includes(normalizedGender)) {
    throw new Error("Gender must be 'male' or 'female'.");
  }

  const activityMultiplier = ACTIVITY_MULTIPLIERS[activityLevel];
  if (!activityMultiplier) {
    throw new Error(`Invalid activityLevel: ${activityLevel}`);
  }

  const adjustment = CALORIE_ADJUSTMENTS[fitnessGoal];
  const proteinMultiplier = PROTEIN_MULTIPLIERS[fitnessGoal];
  if (!adjustment || !proteinMultiplier) {
    throw new Error(`Invalid fitnessGoal: ${fitnessGoal}`);
  }

  // Mifflin-St Jeor BMR
  const bmr =
    10 * weightKg +
    6.25 * heightCm -
    5 * ageYears +
    (normalizedGender === "male" ? 5 : -161);

  const maintenanceCalories = bmr * activityMultiplier;
  const dailyCalories = Math.round(maintenanceCalories * adjustment);
  const proteinGoal = Math.round(weightKg * proteinMultiplier);

  return {
    dailyCalories,
    proteinGoal,
    bmr: Math.round(bmr),
    maintenanceCalories: Math.round(maintenanceCalories)
  };
};

module.exports = calculateNutritionGoals;
  return (
    <div className="dashboard">

      {/* Mobile Header */}
      <header className="mobile-header">
        <div className="mobile-logo">🥗 NutriAI</div>

        <button
          className="hamburger"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          ☰
        </button>
      </header>

      {/* Overlay */}
      {menuOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeMenu}
        ></div>
      )}

      {/* Sidebar */}
     
<aside className={`sidebar ${menuOpen ? "open" : ""}`}>
  <div className="logo">
    🥗 <span>NutriAI</span>
  </div>

  <div className="menu">
    <button
      className="menu-item active"
      onClick={closeMenu}
    >
      🏠 {t("dashboard")}
    </button>

    <button
      className="menu-item"
      onClick={() => {
        closeMenu();
        navigate("/my-profile");
      }}
    >
      👤 {t("myProfile")}
    </button>

    <button
      onClick={() => navigate("/nutrition")}
      className="sidebar-btn menu-item"
    >
      🍎 {t("nutrition")}
    </button>

    <button
      className="menu-item"
      onClick={() => navigate("/FoodAnalysis")}
    >
      🥗 {t("foodAnalysis")}
    </button>

    <button
      className="menu-item"
      onClick={() => navigate("/ExerciseRecommendation")}
    >
      💪 {t("exercise")}
    </button>

    <button
      className="menu-item"
      onClick={() => navigate("/Settings")}
    >
      ⚙️ {t("settings")}
    </button>
  </div>

  <button
    className="logout-btn"
    onClick={handleLogout}
  >
    🚪 {t("logout")}
  </button>
</aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Topbar */}
        <header className="topbar">
          <div className="welcome">
            <h1>Welcome, {user?.name || "User"}</h1>
            <p>Your personalized health dashboard</p>
          </div>

          {/* <div className="profile">
            <div className="avatar">
              {(user?.name || "User").charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{user?.name || "User"}</strong>
              <small>{user?.email || "No email available"}</small>
            </div>
          </div> */}
        </header>

        {/* Today's Consumed Data Progress Cards */}
        <div className="grid grid-cols-3 gap-4 my-6">

          {/* Calories */}
          <div className="bg-gray-800/60 p-5 rounded-xl border border-gray-700">
            <h3 className="text-gray-400 text-sm">
              Daily Calories
            </h3>

            <p className="text-2xl font-bold mt-1 text-white">
              {summary?.calories?.consumed || 0} /
              {" "}
              {summary?.calories?.target || caloriesGoal} kcal
            </p>

            <div className="w-full bg-gray-700 h-2 rounded-full mt-3">
              <div
                className="bg-orange-500 h-2 rounded-full"
                style={{
                  width: `${Math.min(
                    ((summary?.calories?.consumed || 0) /
                      (summary?.calories?.target || caloriesGoal)) *
                    100,
                    100
                  )
                    }%`,
                }}
              ></div>
            </div>
          </div>

          {/* Protein */}
          <div className="bg-gray-800/60 p-5 rounded-xl border border-gray-700">
            <h3 className="text-gray-400 text-sm">
              Protein Goal
            </h3>

            <p className="text-2xl font-bold mt-1 text-white">
              {summary?.protein?.consumed || 0} /
              {" "}
              {summary?.protein?.target || proteinGoal} g
            </p>

            <div className="w-full bg-gray-700 h-2 rounded-full mt-3">
              <div
                className="bg-red-500 h-2 rounded-full"
                style={{
                  width: `${Math.min(
                    ((summary?.protein?.consumed || 0) /
                      (summary?.protein?.target || proteinGoal)) *
                    100,
                    100
                  )
                    }%`,
                }}
              ></div>
            </div>
          </div>

          {/* Water */}
          <div className="bg-gray-800/60 p-5 rounded-xl border border-gray-700">
            <h3 className="text-gray-400 text-sm">
              Water Intake
            </h3>

            <p className="text-2xl font-bold mt-1 text-white">
              {summary?.water?.consumed || 0} /
              {" "}
              {summary?.water?.target || waterIntake} L
            </p>

            <div className="w-full bg-gray-700 h-2 rounded-full mt-3">
              <div
                className="bg-blue-500 h-2 rounded-full"
                style={{
                  width: `${Math.min(
                    ((summary?.water?.consumed || 0) /
                      (summary?.water?.target || waterIntake)) *
                    100,
                    100
                  )
                    }%`,
                }}
              ></div>
            </div>
          </div>
        </div>

        {/* Today's Food Log */}
        <section className="bg-gray-800/60 p-5 rounded-xl border border-gray-700 my-6">

          <div className="flex justify-between items-center flex-wrap gap-3 mb-5">
            <div>
              <h2 className="text-xl font-bold text-white">
                🍽️ Today's Food Log
              </h2>

              <p className="text-gray-400 text-sm mt-1">
                Your saved food details for today
              </p>
            </div>

            <button
              onClick={() => navigate("/FoodAnalysis")}
              className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg"
            >
              + Add Food
            </button>
          </div>

          {foodLoading ? (
            <p className="text-gray-400 text-center py-6">
              Loading foods...
            </p>
          ) : todayFoods.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-3">🥗</div>

              <h3 className="text-white font-semibold">
                No Food Added Today
              </h3>

              <p className="text-gray-400 text-sm mt-2">
                Add your food from Food Analysis to see it here.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {todayFoods.map((food) => (
                  <div
                    key={food._id}
                    className="flex justify-between items-center flex-wrap gap-3 p-4 rounded-lg bg-gray-900/70 border border-gray-700"
                  >
                    <div>
                      <h3 className="text-white font-semibold">
                        {food.name}
                      </h3>

                      <p className="text-gray-400 text-sm mt-1">
                        {food.servingSize || "1 serving"}
                      </p>
                    </div>

                    <div className="flex gap-5">
                      <div>
                        <p className="text-orange-400 font-semibold">
                          {food.calories || 0} kcal
                        </p>
                        <p className="text-gray-500 text-xs">
                          Calories
                        </p>
                      </div>

                      <div>
                        <p className="text-red-400 font-semibold">
                          {food.protein || 0} g
                        </p>
                        <p className="text-gray-500 text-xs">
                          Protein
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Today's Total */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">

                <div className="bg-gray-900/80 p-4 rounded-lg">
                  <p className="text-gray-400 text-sm">
                    Total Foods
                  </p>
                  <h3 className="text-white text-xl font-bold mt-1">
                    {todayFoods.length}
                  </h3>
                </div>

                <div className="bg-gray-900/80 p-4 rounded-lg">
                  <p className="text-gray-400 text-sm">
                    Total Calories
                  </p>
                  <h3 className="text-orange-400 text-xl font-bold mt-1">
                    {totalCalories} kcal
                  </h3>
                </div>

                <div className="bg-gray-900/80 p-4 rounded-lg">
                  <p className="text-gray-400 text-sm">
                    Total Protein
                  </p>
                  <h3 className="text-red-400 text-xl font-bold mt-1">
                    {totalProtein} g
                  </h3>
                </div>

              </div>
            </>
          )}
        </section>

        {/* Quick Actions */}
        <section className="quick-section">
          <h2>Quick Actions</h2>

          <div className="action-grid">

            <button
              className="action-card"
              onClick={() => navigate("/nutrition")}
            >
              <span>🍎</span>
              <div>
                <h3>Nutrition Recommendation</h3>
                <p>Get personalized nutrition advice</p>
              </div>
            </button>

            <button
              className="action-card"
              onClick={() => navigate("/FoodAnalysis")}
            >
              <span>🥗</span>
              <div>
                <h3>Food Analysis</h3>
                <p>Analyze your food and calories</p>
              </div>
            </button>

            <button
              className="action-card"
              onClick={() => navigate("/ExerciseRecommendation")}
            >
              <span>💪</span>
              <div>
                <h3>Exercise Recommendations</h3>
                <p>Get customized workouts based on your calorie target</p>
              </div>
            </button>

          </div>
        </section>

      </main>
    </div>
  );
}

export default Dashboard;
