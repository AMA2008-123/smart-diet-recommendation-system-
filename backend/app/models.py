from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from .database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    
    # Health profile fields
    age = Column(Integer, nullable=True)
    weight = Column(Float, nullable=True)  # in kg
    height = Column(Float, nullable=True)  # in cm
    fitness_goal = Column(String(50), nullable=True)  # weight_loss, muscle_gain, maintenance
    activity_level = Column(String(50), nullable=True)  # sedentary, light, moderate, active, very_active
    dietary_preferences = Column(Text, nullable=True)  # vegetarian, vegan, etc.
    allergies = Column(Text, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    diet_histories = relationship("DietHistory", back_populates="user")
    recommendations = relationship("Recommendation", back_populates="user")

class DietHistory(Base):
    __tablename__ = "diet_histories"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    date = Column(DateTime(timezone=True), server_default=func.now())
    
    # Daily totals
    total_calories = Column(Float, default=0)
    total_protein = Column(Float, default=0)
    total_carbs = Column(Float, default=0)
    total_fat = Column(Float, default=0)
    
    # User metrics at time of logging
    weight_logged = Column(Float, nullable=True)
    bmi_logged = Column(Float, nullable=True)
    
    # Relationship
    user = relationship("User", back_populates="diet_histories")
    food_entries = relationship("FoodEntry", back_populates="diet_history")

class FoodEntry(Base):
    __tablename__ = "food_entries"
    
    id = Column(Integer, primary_key=True, index=True)
    diet_history_id = Column(Integer, ForeignKey("diet_histories.id"), nullable=False)
    food_name = Column(String(100), nullable=False)
    meal_type = Column(String(20), nullable=False)  # breakfast, lunch, dinner, snack
    quantity_g = Column(Float, nullable=False)
    calories = Column(Float, nullable=False)
    protein = Column(Float, nullable=False)
    carbs = Column(Float, nullable=False)
    fat = Column(Float, nullable=False)
    
    # Relationship
    diet_history = relationship("DietHistory", back_populates="food_entries")

class Recommendation(Base):
    __tablename__ = "recommendations"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    generated_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Recommendation data
    daily_calorie_target = Column(Float, nullable=False)
    protein_target = Column(Float, nullable=False)
    carbs_target = Column(Float, nullable=False)
    fat_target = Column(Float, nullable=False)
    
    meal_plan = Column(Text, nullable=True)  # JSON string of meal plan
    food_recommendations = Column(Text, nullable=True)  # JSON string
    recipes = Column(Text, nullable=True)  # JSON string
    tips = Column(Text, nullable=True)  # JSON string
    
    is_active = Column(Integer, default=1)
    
    # Relationship
    user = relationship("User", back_populates="recommendations")