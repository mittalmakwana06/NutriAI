
const calculateNutritionGoals = (profile) => {
  const {
    age,
    gender,
    height,
    weight,
    activityLevel,
    fitnessGoal
  } = profile;

  if (!age || !height || !weight || !gender) {
    throw new Error("Age, gender, height and weight are required.");
  }

  // 1. Calculate BMR using Mifflin-St Jeor formula
  let bmr;

  if (gender === "male") {
    bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
  } else {
    bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
  }

  // 2. Activity multiplier
  const activityMultipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9
  };

  const activityMultiplier =
    activityMultipliers[activityLevel] || 1.2;

  const maintenanceCalories = bmr * activityMultiplier;

  // 3. Adjust calories according to fitness goal
  const calorieAdjustments = {
    weight_loss: 0.85,
    weight_gain: 1.10,
    muscle_gain: 1.08,
    maintain_weight: 1,
    general_fitness: 1
  };

  const adjustment = calorieAdjustments[fitnessGoal] || 1;

  const dailyCalories = Math.round(
    maintenanceCalories * adjustment
  );

  // 4. Protein according to body weight and fitness goal
  const proteinMultipliers = {
    weight_loss: 1.8,
    weight_gain: 1.6,
    muscle_gain: 2.0,
    maintain_weight: 1.4,
    general_fitness: 1.2
  };

  const proteinMultiplier =
    proteinMultipliers[fitnessGoal] || 1.2;

  const proteinGoal = Math.round(weight * proteinMultiplier);

  return {
    dailyCalories,
    proteinGoal,
    bmr: Math.round(bmr),
    maintenanceCalories: Math.round(maintenanceCalories)
  };
};

module.exports = calculateNutritionGoals;
