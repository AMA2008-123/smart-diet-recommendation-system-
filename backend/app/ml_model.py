from pathlib import Path
import warnings

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler

warnings.filterwarnings("ignore")


class DietMLModel:
    def __init__(self):
        self.calorie_predictor = None
        self.scaler = StandardScaler()
        self.foods_df = None
        self.backend_dir = Path(__file__).resolve().parents[1]
        self.project_dir = self.backend_dir.parent
        self.model_dir = self.backend_dir / "models"

    def _dataset_candidates(self):
        return [
            self.project_dir / "data" / "daily_food_nutrition_dataset.csv",
            self.backend_dir / "data" / "raw" / "food_nutrition_dataset.csv",
        ]

    def load_data(self):
        """Load and normalize the nutrition dataset with Pandas."""
        for path in self._dataset_candidates():
            if path.exists():
                raw_df = pd.read_csv(path, engine="python", on_bad_lines="skip")
                self.foods_df = self._normalize_food_data(raw_df)
                return self.foods_df

        self.foods_df = self._build_fallback_dataset()
        return self.foods_df

    def _normalize_food_data(self, df):
        column_map = {
            "Calories (kcal)": "Calories",
            "Protein (g)": "Protein_g",
            "Carbohydrates (g)": "Carbs_g",
            "Fat (g)": "Fat_g",
            "Fiber (g)": "Fiber_g",
            "Sugars (g)": "Sugars_g",
            "Sodium (mg)": "Sodium_mg",
        }
        normalized = df.rename(columns=column_map).copy()

        required_columns = {
            "Food_Item": "",
            "Category": "General",
            "Calories": 0.0,
            "Protein_g": 0.0,
            "Carbs_g": 0.0,
            "Fat_g": 0.0,
            "Fiber_g": 0.0,
            "Meal_Type": "Any",
        }

        for column, default in required_columns.items():
            if column not in normalized.columns:
                normalized[column] = default

        numeric_columns = ["Calories", "Protein_g", "Carbs_g", "Fat_g", "Fiber_g"]
        for column in numeric_columns:
            normalized[column] = pd.to_numeric(normalized[column], errors="coerce").fillna(0.0)

        text_columns = ["Food_Item", "Category", "Meal_Type"]
        for column in text_columns:
            normalized[column] = normalized[column].fillna("Unknown").astype(str).str.strip()

        normalized["protein_density"] = normalized["Protein_g"] / normalized["Calories"].replace(0, np.nan)
        normalized["fiber_density"] = normalized["Fiber_g"] / normalized["Calories"].replace(0, np.nan)
        normalized["macro_balance"] = (
            normalized["Protein_g"] * 4 + normalized["Carbs_g"] * 4 + normalized["Fat_g"] * 9
        ) / normalized["Calories"].replace(0, np.nan)

        normalized = normalized.replace([np.inf, -np.inf], 0).fillna(0)
        return normalized.sort_values(["Meal_Type", "Calories"]).reset_index(drop=True)

    def _build_fallback_dataset(self):
        fallback = pd.DataFrame(
            [
                ["Oatmeal Bowl", "Whole Grain", 220, 8, 39, 4, 6, "Breakfast"],
                ["Greek Yogurt", "Protein/Dairy", 150, 15, 9, 4, 0, "Breakfast"],
                ["Grilled Chicken Salad", "Meal/Protein", 350, 30, 10, 20, 5, "Lunch"],
                ["Brown Rice Bowl", "Grain", 280, 7, 56, 2, 4, "Lunch"],
                ["Baked Salmon", "Protein/Fish", 320, 28, 2, 19, 0, "Dinner"],
                ["Mixed Nuts", "Healthy Fat", 180, 6, 8, 15, 3, "Snack"],
            ],
            columns=[
                "Food_Item",
                "Category",
                "Calories",
                "Protein_g",
                "Carbs_g",
                "Fat_g",
                "Fiber_g",
                "Meal_Type",
            ],
        )
        return self._normalize_food_data(fallback)

    def train_calorie_predictor(self):
        """Train a small regression model for calorie target estimation."""
        np.random.seed(42)
        n_samples = 6000

        ages = np.random.randint(18, 66, n_samples)
        weights = np.random.uniform(42, 125, n_samples)
        heights = np.random.uniform(148, 198, n_samples)
        goal_codes = np.random.choice([0, 1, 2], n_samples)  # loss, maintain, gain
        activity_codes = np.random.choice([0, 1, 2, 3, 4], n_samples)
        genders = np.random.choice([0, 1], n_samples)

        bmi = weights / ((heights / 100) ** 2)
        bmr = 10 * weights + 6.25 * heights - 5 * ages + np.where(genders == 0, 5, -161)
        activity_multiplier = np.array([1.2, 1.375, 1.55, 1.725, 1.9])[activity_codes]
        goal_adjustment = np.array([-450, 0, 280])[goal_codes]
        calorie_target = np.clip(bmr * activity_multiplier + goal_adjustment, 1200, 4200)

        features = np.column_stack([ages, weights, heights, bmi, goal_codes, activity_codes])
        features_scaled = self.scaler.fit_transform(features)

        self.calorie_predictor = RandomForestRegressor(
            n_estimators=160,
            max_depth=12,
            random_state=42,
            n_jobs=1,
        )
        self.calorie_predictor.fit(features_scaled, calorie_target)
        return self.calorie_predictor

    def _goal_code(self, goal):
        return {"weight_loss": 0, "maintenance": 1, "muscle_gain": 2}.get(goal, 1)

    def _activity_code(self, activity_level):
        return {
            "sedentary": 0,
            "light": 1,
            "moderate": 2,
            "active": 3,
            "very_active": 4,
        }.get(activity_level, 2)

    def predict_calories(self, age, weight, height, goal, activity_level="moderate"):
        if self.calorie_predictor is None:
            self.train_calorie_predictor()

        bmi = weight / ((height / 100) ** 2)
        features = np.array(
            [[age, weight, height, bmi, self._goal_code(goal), self._activity_code(activity_level)]]
        )
        features_scaled = self.scaler.transform(features)
        prediction = self.calorie_predictor.predict(features_scaled)[0]
        return int(np.clip(round(prediction), 1200, 4200))

    def calculate_macros(self, calories, goal):
        if goal == "weight_loss":
            ratios = {"protein": 0.35, "carbs": 0.35, "fat": 0.30}
        elif goal == "muscle_gain":
            ratios = {"protein": 0.30, "carbs": 0.45, "fat": 0.25}
        else:
            ratios = {"protein": 0.28, "carbs": 0.42, "fat": 0.30}

        return {
            "protein": round(calories * ratios["protein"] / 4),
            "carbs": round(calories * ratios["carbs"] / 4),
            "fat": round(calories * ratios["fat"] / 9),
        }

    def _apply_dietary_preference_filter(self, foods, dietary_preferences):
        preference = (dietary_preferences or "").strip().lower()
        if not preference:
            return foods

        lower_name = foods["Food_Item"].str.lower()
        lower_category = foods["Category"].str.lower()

        animal_keywords = "chicken|beef|fish|salmon|shrimp|turkey|egg|mutton"
        dairy_keywords = "milk|paneer|cheese|yogurt"

        if "vegan" in preference:
            return foods[
                ~lower_name.str.contains(animal_keywords, na=False)
                & ~lower_name.str.contains(dairy_keywords, na=False)
                & ~lower_category.str.contains("dairy|fish|meat|protein/fish", na=False)
            ]

        if "vegetarian" in preference:
            return foods[
                ~lower_name.str.contains(animal_keywords, na=False)
                & ~lower_category.str.contains("fish|meat", na=False)
            ]

        if "high protein" in preference:
            return foods[foods["Protein_g"] >= foods["Protein_g"].median()]

        return foods

    def recommend_foods(self, goal, macros, dietary_preferences=None, limit=6):
        if self.foods_df is None:
            self.load_data()

        foods = self._apply_dietary_preference_filter(self.foods_df.copy(), dietary_preferences)
        if foods.empty:
            foods = self.foods_df.copy()

        if goal == "weight_loss":
            foods["score"] = (
                foods["protein_density"] * 45
                + foods["fiber_density"] * 30
                - (foods["Calories"] / 400)
            )
        elif goal == "muscle_gain":
            foods["score"] = (
                foods["Protein_g"] * 1.8
                + foods["Carbs_g"] * 0.45
                + foods["macro_balance"] * 10
            )
        else:
            target_calories = 250
            foods["score"] = (
                foods["macro_balance"] * 10
                + foods["Fiber_g"] * 1.4
                - abs(foods["Calories"] - target_calories) / 80
            )

        top_foods = foods.sort_values("score", ascending=False).drop_duplicates("Food_Item").head(limit)
        return top_foods[
            ["Food_Item", "Category", "Calories", "Protein_g", "Carbs_g", "Fat_g", "Fiber_g", "Meal_Type"]
        ].to_dict(orient="records")

    def recommend_recipes(self, goal, dietary_preferences=None):
        foods = self.recommend_foods(goal, {"protein": 0, "carbs": 0, "fat": 0}, dietary_preferences, limit=4)
        recipes = []
        for item in foods:
            food_name = item["Food_Item"]
            meal_type = item["Meal_Type"]
            side_one = "mixed vegetables"
            side_two = "brown rice"

            if meal_type == "Breakfast":
                description = f"A quick breakfast built around {food_name.lower()} for a steady start to the day."
                ingredients = [
                    f"1 serving {food_name.lower()}",
                    "1 bowl fresh fruit",
                    "1 spoon seeds or nuts",
                    "A pinch of salt and pepper",
                ]
                steps = [
                    f"Prepare the {food_name.lower()} as your main breakfast item.",
                    "Add fruit on the side for natural energy.",
                    "Top with seeds or nuts for extra nutrition.",
                    "Serve warm and keep the portion balanced.",
                ]
            elif meal_type == "Snack":
                description = f"A light snack using {food_name.lower()} to keep you full between meals."
                ingredients = [
                    f"1 serving {food_name.lower()}",
                    "1 small fruit or cucumber slices",
                    "A handful of nuts or seeds",
                ]
                steps = [
                    f"Portion the {food_name.lower()} into a small bowl or plate.",
                    "Add fruit or cucumber slices on the side.",
                    "Finish with nuts or seeds for extra crunch.",
                ]
            else:
                if goal == "muscle_gain":
                    side_two = "quinoa"
                if goal == "weight_loss":
                    side_two = "a light salad"

                description = f"A simple plate with {food_name.lower()} and wholesome sides for an easy balanced meal."
                ingredients = [
                    f"1 serving {food_name.lower()}",
                    f"1 cup {side_one}",
                    f"1 cup {side_two}",
                    "1 teaspoon olive oil",
                    "Salt, pepper, and herbs to taste",
                ]
                steps = [
                    f"Cook or reheat the {food_name.lower()} until ready to serve.",
                    f"Prepare {side_one} and {side_two} alongside it.",
                    "Season lightly with olive oil, herbs, salt, and pepper.",
                    "Serve everything together as a balanced plate.",
                ]

            recipes.append(
                {
                    "recipe_name": f"{food_name} Recipe",
                    "description": description,
                    "calories": int(round(item["Calories"] * 1.6)),
                    "protein": int(round(item["Protein_g"] * 1.5)),
                    "carbs": int(round(item["Carbs_g"] * 1.4)),
                    "fat": int(round(item["Fat_g"] * 1.3)),
                    "prep_time": 10 if meal_type in {"Breakfast", "Snack"} else 20,
                    "difficulty": "Easy" if meal_type != "Dinner" else "Medium",
                    "ingredients": ingredients,
                    "steps": steps,
                }
            )
        return recipes

    def save_model(self):
        self.model_dir.mkdir(parents=True, exist_ok=True)
        if self.calorie_predictor is not None:
            joblib.dump(self.calorie_predictor, self.model_dir / "calorie_predictor.pkl")
            joblib.dump(self.scaler, self.model_dir / "scaler.pkl")

    def load_model(self):
        predictor_path = self.model_dir / "calorie_predictor.pkl"
        scaler_path = self.model_dir / "scaler.pkl"
        if predictor_path.exists() and scaler_path.exists():
            loaded_predictor = joblib.load(predictor_path)
            loaded_scaler = joblib.load(scaler_path)
            if getattr(loaded_scaler, "n_features_in_", None) != 6:
                return False
            self.calorie_predictor = loaded_predictor
            self.scaler = loaded_scaler
            return True
        return False
