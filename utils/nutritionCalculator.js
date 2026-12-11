const calculateNutritionGoals = (profile) => {
  const { age, gender, height, weight, activityLevel, fitnessGoal } = profile;

  if (!age || !height || !weight || !gender) {
    throw new Error("Age, gender, height and weight are required.");
  }

  // Inputs ko hamesha kg/cm mein normalize karo
  const weightKg = Number(weight);
  const heightCm = Number(height);

  if (weightKg <= 0 || heightCm <= 0) {
    throw new Error("Weight and height must be positive numbers.");
  }

  // Sirf valid gender allow karo
  if (!["male", "female"].includes(gender)) {
    throw new Error("Gender must be 'male' or 'female'.");
  }

  const bmr =
    gender === "male"
      ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
      : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;

  const activityMultipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9
  };

  // Invalid activity par error do, silently default mat karo
  const activityMultiplier = activityMultipliers[activityLevel];
  if (!activityMultiplier) {
    throw new Error(`Invalid activityLevel: ${activityLevel}`);
  }

  const calorieAdjustments = {
    weight_loss: 0.85,
    weight_gain: 1.1,
    muscle_gain: 1.08,
    maintain_weight: 1,
    general_fitness: 1
  };

  const adjustment = calorieAdjustments[fitnessGoal];
  if (!adjustment) {
    throw new Error(`Invalid fitnessGoal: ${fitnessGoal}`);
  }

  const maintenanceCalories = bmr * activityMultiplier;
  const dailyCalories = Math.round(maintenanceCalories * adjustment);

  const proteinMultipliers = {
    weight_loss: 1.8,
    weight_gain: 1.6,
    muscle_gain: 2.0,
    maintain_weight: 1.4,
    general_fitness: 1.2
  };

  const proteinMultiplier = proteinMultipliers[fitnessGoal];
  const proteinGoal = Math.round(weightKg * proteinMultiplier);

  return {
    dailyCalories,
    proteinGoal,
    bmr: Math.round(bmr),
    maintenanceCalories: Math.round(maintenanceCalories)
  };
};