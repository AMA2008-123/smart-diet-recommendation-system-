from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List

# User schemas
class UserCreate(BaseModel):
    username: str
    email: str
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class UserProfile(BaseModel):
    age: Optional[int] = None
    weight: Optional[float] = None
    height: Optional[float] = None
    fitness_goal: Optional[str] = None
    activity_level: Optional[str] = None
    dietary_preferences: Optional[str] = None
    allergies: Optional[str] = None

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    age: Optional[int] = None
    weight: Optional[float] = None
    height: Optional[float] = None
    fitness_goal: Optional[str] = None
    bmi: Optional[float] = None
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

# Recommendation schemas
class RecommendationRequest(BaseModel):
    age: int
    weight: float
    height: float
    fitness_goal: str
    activity_level: str = "moderate"
    dietary_preferences: Optional[str] = None

class FoodRecommendation(BaseModel):
    food_name: str
    category: str
    calories_per_100g: float
    protein_per_100g: float
    carbs_per_100g: float
    fat_per_100g: float

class RecipeRecommendation(BaseModel):
    recipe_name: str
    calories: int
    protein: int
    carbs: int
    fat: int
    prep_time: int
    difficulty: str

class MealPlan(BaseModel):
    meal: str
    calories: int
    protein: int
    carbs: int
    fat: int

class RecommendationResponse(BaseModel):
    bmi: float
    bmi_category: str
    daily_calorie_target: int
    macros: dict
    recommended_foods: List[dict]
    recommended_recipes: List[dict]
    meal_plan: List[MealPlan]
    tips: List[str]
    workflow_steps: Optional[List[str]] = None
    generated_at: datetime

# Diet history schemas
class FoodEntryCreate(BaseModel):
    food_name: str
    meal_type: str
    quantity_g: float
    calories: float
    protein: float
    carbs: float
    fat: float

class DietHistoryCreate(BaseModel):
    weight_logged: Optional[float] = None
    food_entries: List[FoodEntryCreate]

class DietHistoryResponse(BaseModel):
    id: int
    date: datetime
    total_calories: float
    total_protein: float
    total_carbs: float
    total_fat: float
    weight_logged: Optional[float] = None
    bmi_logged: Optional[float] = None
