from datetime import datetime

from .ml_model import DietMLModel


class RecommendationEngine:
    def __init__(self):
        self.ml_model = DietMLModel()
        self.ml_model.load_data()
        if not self.ml_model.load_model():
            self.ml_model.train_calorie_predictor()
            self.ml_model.save_model()

    def calculate_bmi(self, weight_kg, height_cm):
        height_m = height_cm / 100
        bmi = weight_kg / (height_m**2)
        return round(bmi, 1)

    def get_bmi_category(self, bmi):
        if bmi < 18.5:
            return "Underweight"
        if bmi < 25:
            return "Normal weight"
        if bmi < 30:
            return "Overweight"
        return "Obese"

    def create_meal_plan(self, total_calories, macros):
        meal_distribution = {
            "Breakfast": 0.25,
            "Lunch": 0.35,
            "Dinner": 0.30,
            "Snacks": 0.10,
        }

        meal_plan = []
        for meal, share in meal_distribution.items():
            meal_plan.append(
                {
                    "meal": meal,
                    "calories": round(total_calories * share),
                    "protein": round(macros["protein"] * share),
                    "carbs": round(macros["carbs"] * share),
                    "fat": round(macros["fat"] * share),
                }
            )
        return meal_plan

    def get_fitness_tips(self, goal):
        tips = {
            "weight_loss": [
                "Use high-fiber foods to stay full for longer.",
                "Keep a 300 to 500 calorie deficit instead of crash dieting.",
                "Pair daily walking with strength training for better fat loss.",
                "Choose water, black coffee, or unsweetened drinks most of the time.",
            ],
            "muscle_gain": [
                "Spread protein across 4 to 5 meals to support recovery.",
                "Add complex carbs around workouts for better training output.",
                "Increase calories gradually so weight gain stays leaner.",
                "Sleep at least 7 hours to help muscle repair.",
            ],
            "maintenance": [
                "Build plates around protein, vegetables, and whole grains.",
                "Track portion sizes for one week to learn your baseline intake.",
                "Use snacks strategically instead of grazing mindlessly.",
                "Keep activity consistent even on rest days with light movement.",
            ],
        }
        return tips.get(goal, tips["maintenance"])

    def build_workflow_explanation(self, age, weight, height, goal, activity_level):
        return [
            f"Pandas loads the nutrition dataset and cleans meal, calorie, and macro columns for analysis.",
            f"The ML model reads age {age}, weight {weight} kg, height {height} cm, goal '{goal}', and activity '{activity_level}'.",
            "A Random Forest regressor estimates your daily calorie target from synthetic metabolism and activity data.",
            "Rule-based nutrition logic converts calories into protein, carbs, and fat targets.",
            "Pandas ranks foods from the dataset to match your goal and suggests meals for breakfast, lunch, dinner, and snacks.",
        ]

    def generate_recommendations(self, age, weight, height, goal, activity_level="moderate", dietary_preferences=None):
        bmi = self.calculate_bmi(weight, height)
        bmi_category = self.get_bmi_category(bmi)
        daily_calories = self.ml_model.predict_calories(age, weight, height, goal, activity_level)
        macros = self.ml_model.calculate_macros(daily_calories, goal)
        recommended_foods = self.ml_model.recommend_foods(goal, macros, dietary_preferences=dietary_preferences)
        recommended_recipes = self.ml_model.recommend_recipes(goal, dietary_preferences=dietary_preferences)
        meal_plan = self.create_meal_plan(daily_calories, macros)
        tips = self.get_fitness_tips(goal)

        return {
            "bmi": bmi,
            "bmi_category": bmi_category,
            "daily_calorie_target": daily_calories,
            "macros": macros,
            "recommended_foods": recommended_foods,
            "recommended_recipes": recommended_recipes,
            "meal_plan": meal_plan,
            "tips": tips,
            "workflow_steps": self.build_workflow_explanation(age, weight, height, goal, activity_level),
            "generated_at": datetime.now(),
        }
