from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import schemas, models, auth
from ..database import get_db
from ..recommendation_engine import RecommendationEngine
import json

router = APIRouter(prefix="/api/recommendations", tags=["recommendations"])
recommendation_engine = RecommendationEngine()


@router.post("/public-generate", response_model=schemas.RecommendationResponse)
def generate_public_recommendations(request: schemas.RecommendationRequest):
    """Generate public diet recommendations for the website demo."""
    recommendations = recommendation_engine.generate_recommendations(
        age=request.age,
        weight=request.weight,
        height=request.height,
        goal=request.fitness_goal,
        activity_level=request.activity_level,
        dietary_preferences=request.dietary_preferences,
    )
    return schemas.RecommendationResponse(**recommendations)

@router.post("/generate", response_model=schemas.RecommendationResponse)
def generate_recommendations(
    request: schemas.RecommendationRequest,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    """Generate diet recommendations for user"""
    
    # Generate recommendations
    recommendations = recommendation_engine.generate_recommendations(
        age=request.age,
        weight=request.weight,
        height=request.height,
        goal=request.fitness_goal,
        activity_level=request.activity_level,
        dietary_preferences=request.dietary_preferences,
    )
    
    # Save to database for history
    db_recommendation = models.Recommendation(
        user_id=current_user.id,
        daily_calorie_target=recommendations['daily_calorie_target'],
        protein_target=recommendations['macros']['protein'],
        carbs_target=recommendations['macros']['carbs'],
        fat_target=recommendations['macros']['fat'],
        meal_plan=json.dumps(recommendations['meal_plan']),
        food_recommendations=json.dumps(recommendations['recommended_foods']),
        recipes=json.dumps(recommendations['recommended_recipes']),
        tips=json.dumps(recommendations['tips']),
        is_active=1
    )
    
    db.add(db_recommendation)
    db.commit()
    
    return schemas.RecommendationResponse(**recommendations)

@router.get("/history")
def get_recommendation_history(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
    limit: int = 10
):
    """Get user's recommendation history"""
    history = db.query(models.Recommendation).filter(
        models.Recommendation.user_id == current_user.id
    ).order_by(models.Recommendation.generated_at.desc()).limit(limit).all()
    
    return history

@router.post("/track-diet")
def track_diet(
    diet_data: schemas.DietHistoryCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    """Log daily diet intake"""
    
    # Calculate totals
    total_calories = sum(entry.calories for entry in diet_data.food_entries)
    total_protein = sum(entry.protein for entry in diet_data.food_entries)
    total_carbs = sum(entry.carbs for entry in diet_data.food_entries)
    total_fat = sum(entry.fat for entry in diet_data.food_entries)
    
    # Calculate BMI if weight provided
    bmi_logged = None
    if diet_data.weight_logged and current_user.height:
        height_m = current_user.height / 100
        bmi_logged = round(diet_data.weight_logged / (height_m ** 2), 1)
    
    # Create diet history entry
    diet_history = models.DietHistory(
        user_id=current_user.id,
        total_calories=total_calories,
        total_protein=total_protein,
        total_carbs=total_carbs,
        total_fat=total_fat,
        weight_logged=diet_data.weight_logged,
        bmi_logged=bmi_logged
    )
    
    db.add(diet_history)
    db.flush()  # Get ID without committing
    
    # Add food entries
    for entry in diet_data.food_entries:
        food_entry = models.FoodEntry(
            diet_history_id=diet_history.id,
            food_name=entry.food_name,
            meal_type=entry.meal_type,
            quantity_g=entry.quantity_g,
            calories=entry.calories,
            protein=entry.protein,
            carbs=entry.carbs,
            fat=entry.fat
        )
        db.add(food_entry)
    
    db.commit()
    
    return {"message": "Diet tracked successfully", "total_calories": total_calories}
