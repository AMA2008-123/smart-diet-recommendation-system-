import React, { useState } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Grid,
  Typography,
  Box,
  Card,
  CardContent,
  Stepper,
  Step,
  StepLabel,
  Alert,
  CircularProgress,
  Divider,
  Chip,
} from '@mui/material';
import { recommendationService } from '../services/api';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const Recommendations = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const [formData, setFormData] = useState({
    age: '',
    weight: '',
    height: '',
    fitness_goal: 'maintenance',
    activity_level: 'moderate',
    dietary_preferences: '',
  });

  const goals = [
    { value: 'weight_loss', label: 'Weight Loss', color: '#FF9800' },
    { value: 'maintenance', label: 'Maintenance', color: '#4CAF50' },
    { value: 'muscle_gain', label: 'Muscle Gain', color: '#2196F3' },
  ];

  const activityLevels = [
    { value: 'sedentary', label: 'Sedentary (Little or no exercise)' },
    { value: 'light', label: 'Light (Exercise 1-3 days/week)' },
    { value: 'moderate', label: 'Moderate (Exercise 3-5 days/week)' },
    { value: 'active', label: 'Active (Exercise 6-7 days/week)' },
    { value: 'very_active', label: 'Very Active (Athlete)' },
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const response = await recommendationService.generateRecommendations({
        age: parseInt(formData.age),
        weight: parseFloat(formData.weight),
        height: parseFloat(formData.height),
        fitness_goal: formData.fitness_goal,
        activity_level: formData.activity_level,
        dietary_preferences: formData.dietary_preferences,
      });
      setRecommendations(response.data);
      setActiveStep(1);
    } catch (error) {
      console.error('Error generating recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#4CAF50', '#FF9800', '#2196F3'];

  const MacroPieChart = () => {
    if (!recommendations) return null;
    const data = [
      { name: 'Protein', value: recommendations.macros.protein * 4 },
      { name: 'Carbs', value: recommendations.macros.carbs * 4 },
      { name: 'Fat', value: recommendations.macros.fat * 9 },
    ];
    return (
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    );
  };

  const MealPlanChart = () => {
    if (!recommendations) return null;
    const data = recommendations.meal_plan.map((meal) => ({
      meal: meal.meal,
      calories: meal.calories,
      protein: meal.protein,
      carbs: meal.carbs,
      fat: meal.fat,
    }));
    return (
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="meal" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="calories" fill="#4CAF50" name="Calories" />
          <Bar dataKey="protein" fill="#FF9800" name="Protein (g)" />
          <Bar dataKey="carbs" fill="#2196F3" name="Carbs (g)" />
          <Bar dataKey="fat" fill="#F44336" name="Fat (g)" />
        </BarChart>
      </ResponsiveContainer>
    );
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        <Step>
          <StepLabel>Enter Your Details</StepLabel>
        </Step>
        <Step>
          <StepLabel>View Recommendations</StepLabel>
        </Step>
      </Stepper>

      {activeStep === 0 && (
        <Paper sx={{ p: 4 }}>
          <Typography variant="h5" gutterBottom>
            Tell us about yourself
          </Typography>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
            We'll use this information to generate personalized diet recommendations
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Age"
                name="age"
                type="number"
                value={formData.age}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Weight (kg)"
                name="weight"
                type="number"
                value={formData.weight}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Height (cm)"
                name="height"
                type="number"
                value={formData.height}
                onChange={handleChange}
                required
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Fitness Goal"
                name="fitness_goal"
                value={formData.fitness_goal}
                onChange={handleChange}
                SelectProps={{ native: true }}
              >
                {goals.map((goal) => (
                  <option key={goal.value} value={goal.value}>
                    {goal.label}
                  </option>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Activity Level"
                name="activity_level"
                value={formData.activity_level}
                onChange={handleChange}
                SelectProps={{ native: true }}
              >
                {activityLevels.map((level) => (
                  <option key={level.value} value={level.value}>
                    {level.label}
                  </option>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Dietary Preferences (optional)"
                name="dietary_preferences"
                placeholder="e.g., vegetarian, vegan, no restrictions"
                value={formData.dietary_preferences}
                onChange={handleChange}
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
            <Button
              variant="contained"
              size="large"
              onClick={handleSubmit}
              disabled={!formData.age || !formData.weight || !formData.height}
            >
              Generate Recommendations
            </Button>
          </Box>
        </Paper>
      )}

      {activeStep === 1 && recommendations && (
        <Box>
          {/* Health Summary */}
          <Paper sx={{ p: 3, mb: 3, bgcolor: '#E8F5E9' }}>
            <Typography variant="h6" gutterBottom>
              Your Health Summary
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6} sm={3}>
                <Typography variant="body2" color="textSecondary">
                  BMI
                </Typography>
                <Typography variant="h5">{recommendations.bmi}</Typography>
                <Typography variant="caption">{recommendations.bmi_category}</Typography>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Typography variant="body2" color="textSecondary">
                  Daily Calories
                </Typography>
                <Typography variant="h5">{recommendations.daily_calorie_target}</Typography>
                <Typography variant="caption">kcal/day</Typography>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Typography variant="body2" color="textSecondary">
                  Protein Goal
                </Typography>
                <Typography variant="h5">{recommendations.macros.protein}g</Typography>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Typography variant="body2" color="textSecondary">
                  Carbs / Fat
                </Typography>
                <Typography variant="h5">
                  {recommendations.macros.carbs}g / {recommendations.macros.fat}g
                </Typography>
              </Grid>
            </Grid>
          </Paper>

          {/* Macro Distribution */}
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Macronutrient Distribution
            </Typography>
            <MacroPieChart />
          </Paper>

          {/* Meal Plan */}
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Daily Meal Plan
            </Typography>
            <MealPlanChart />
            
            <Grid container spacing={2} sx={{ mt: 2 }}>
              {recommendations.meal_plan.map((meal, idx) => (
                <Grid item xs={12} sm={3} key={idx}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" color="primary">
                        {meal.meal}
                      </Typography>
                      <Typography variant="body2">
                        Calories: {meal.calories} kcal
                      </Typography>
                      <Typography variant="body2">
                        P: {meal.protein}g | C: {meal.carbs}g | F: {meal.fat}g
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Paper>

          {/* Food Recommendations */}
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Recommended Foods
            </Typography>
            <Grid container spacing={2}>
              {recommendations.recommended_foods.map((food, idx) => (
                <Grid item xs={12} sm={6} md={4} key={idx}>
                  <Card>
                    <CardContent>
                      <Typography variant="subtitle1" fontWeight="bold">
                        {food.Food_Item}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {food.Category}
                      </Typography>
                      <Divider sx={{ my: 1 }} />
                      <Typography variant="body2">
                        Calories: {food.Calories} kcal/100g
                      </Typography>
                      <Typography variant="body2">
                        P: {food.Protein_g}g | C: {food.Carbs_g}g | F: {food.Fat_g}g
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Paper>

          {/* Recipe Recommendations */}
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Recommended Recipes
            </Typography>
            <Grid container spacing={2}>
              {recommendations.recommended_recipes.map((recipe, idx) => (
                <Grid item xs={12} sm={6} md={4} key={idx}>
                  <Card>
                    <CardContent>
                      <Typography variant="subtitle1" fontWeight="bold">
                        {recipe.recipe_name}
                      </Typography>
                      <Box sx={{ mt: 1 }}>
                        <Chip size="small" label={`${recipe.prep_time} min`} sx={{ mr: 1 }} />
                        <Chip size="small" label={recipe.difficulty} />
                      </Box>
                      <Typography variant="body2" sx={{ mt: 1 }}>
                        Calories: {recipe.calories} kcal
                      </Typography>
                      <Typography variant="body2">
                        P: {recipe.protein}g | C: {recipe.carbs}g | F: {recipe.fat}g
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Paper>

          {/* Fitness Tips */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Fitness Tips
            </Typography>
            <Grid container spacing={1}>
              {recommendations.tips.map((tip, idx) => (
                <Grid item xs={12} key={idx}>
                  <Alert severity="info" icon={false}>
                    {tip}
                  </Alert>
                </Grid>
              ))}
            </Grid>
          </Paper>

          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
            <Button variant="outlined" onClick={() => setActiveStep(0)}>
              Back
            </Button>
            <Button variant="contained" onClick={() => window.location.href = '/track'}>
              Track Today's Diet →
            </Button>
          </Box>
        </Box>
      )}
    </Container>
  );
};

export default Recommendations;