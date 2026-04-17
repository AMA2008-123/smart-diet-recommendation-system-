import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Box,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  MenuItem,
  Chip,
  Alert,
} from '@mui/material';
import { Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material';
import { recommendationService } from '../services/api';

const DietTracker = () => {
  const [weight, setWeight] = useState('');
  const [foodEntries, setFoodEntries] = useState([]);
  const [currentFood, setCurrentFood] = useState({
    food_name: '',
    meal_type: 'breakfast',
    quantity_g: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
  });
  const [success, setSuccess] = useState(false);

  const mealTypes = [
    { value: 'breakfast', label: 'Breakfast' },
    { value: 'lunch', label: 'Lunch' },
    { value: 'dinner', label: 'Dinner' },
    { value: 'snack', label: 'Snack' },
  ];

  const handleFoodChange = (e) => {
    setCurrentFood({ ...currentFood, [e.target.name]: e.target.value });
  };

  const addFoodEntry = () => {
    if (currentFood.food_name && currentFood.quantity_g && currentFood.calories) {
      setFoodEntries([...foodEntries, { ...currentFood, id: Date.now() }]);
      setCurrentFood({
        food_name: '',
        meal_type: 'breakfast',
        quantity_g: '',
        calories: '',
        protein: '',
        carbs: '',
        fat: '',
      });
    }
  };

  const removeFoodEntry = (id) => {
    setFoodEntries(foodEntries.filter(entry => entry.id !== id));
  };

  const calculateTotals = () => {
    const totals = foodEntries.reduce(
      (acc, entry) => ({
        calories: acc.calories + parseFloat(entry.calories || 0),
        protein: acc.protein + parseFloat(entry.protein || 0),
        carbs: acc.carbs + parseFloat(entry.carbs || 0),
        fat: acc.fat + parseFloat(entry.fat || 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
    return totals;
  };

  const handleSubmit = async () => {
    try {
      await recommendationService.trackDiet({
        weight_logged: weight ? parseFloat(weight) : null,
        food_entries: foodEntries.map(({ id, ...entry }) => entry),
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      setFoodEntries([]);
      setWeight('');
    } catch (error) {
      console.error('Error tracking diet:', error);
    }
  };

  const totals = calculateTotals();

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          Track Your Daily Diet
        </Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
          Log everything you eat to monitor your progress
        </Typography>

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            Diet tracked successfully! Keep up the good work!
          </Alert>
        )}

        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Today's Weight (kg) - Optional"
              type="number"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
            />
          </Grid>
        </Grid>

        <Typography variant="h6" sx={{ mt: 3, mb: 2 }}>
          Add Food Entry
        </Typography>

        <Grid container spacing={2}>
          <Grid item xs={12} sm={3}>
            <TextField
              fullWidth
              label="Food Name"
              name="food_name"
              value={currentFood.food_name}
              onChange={handleFoodChange}
            />
          </Grid>
          <Grid item xs={12} sm={2}>
            <TextField
              fullWidth
              select
              label="Meal Type"
              name="meal_type"
              value={currentFood.meal_type}
              onChange={handleFoodChange}
              SelectProps={{ native: true }}
            >
              {mealTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={6} sm={2}>
            <TextField
              fullWidth
              label="Quantity (g)"
              name="quantity_g"
              type="number"
              value={currentFood.quantity_g}
              onChange={handleFoodChange}
            />
          </Grid>
          <Grid item xs={6} sm={2}>
            <TextField
              fullWidth
              label="Calories"
              name="calories"
              type="number"
              value={currentFood.calories}
              onChange={handleFoodChange}
            />
          </Grid>
          <Grid item xs={6} sm={2}>
            <TextField
              fullWidth
              label="Protein (g)"
              name="protein"
              type="number"
              value={currentFood.protein}
              onChange={handleFoodChange}
            />
          </Grid>
          <Grid item xs={6} sm={2}>
            <TextField
              fullWidth
              label="Carbs (g)"
              name="carbs"
              type="number"
              value={currentFood.carbs}
              onChange={handleFoodChange}
            />
          </Grid>
          <Grid item xs={6} sm={2}>
            <TextField
              fullWidth
              label="Fat (g)"
              name="fat"
              type="number"
              value={currentFood.fat}
              onChange={handleFoodChange}
            />
          </Grid>
          <Grid item xs={12}>
            <Button variant="outlined" startIcon={<AddIcon />} onClick={addFoodEntry}>
              Add Food
            </Button>
          </Grid>
        </Grid>

        {foodEntries.length > 0 && (
          <>
            <Typography variant="h6" sx={{ mt: 3, mb: 2 }}>
              Today's Food Log
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Food</TableCell>
                    <TableCell>Meal</TableCell>
                    <TableCell align="right">Qty (g)</TableCell>
                    <TableCell align="right">Cal</TableCell>
                    <TableCell align="right">P</TableCell>
                    <TableCell align="right">C</TableCell>
                    <TableCell align="right">F</TableCell>
                    <TableCell align="center">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {foodEntries.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell>{entry.food_name}</TableCell>
                      <TableCell>
                        <Chip size="small" label={entry.meal_type} />
                      </TableCell>
                      <TableCell align="right">{entry.quantity_g}</TableCell>
                      <TableCell align="right">{entry.calories}</TableCell>
                      <TableCell align="right">{entry.protein}</TableCell>
                      <TableCell align="right">{entry.carbs}</TableCell>
                      <TableCell align="right">{entry.fat}</TableCell>
                      <TableCell align="center">
                        <IconButton size="small" onClick={() => removeFoodEntry(entry.id)}>
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                    <TableCell colSpan={3} align="right">
                      <strong>Total</strong>
                    </TableCell>
                    <TableCell align="right"><strong>{totals.calories}</strong></TableCell>
                    <TableCell align="right"><strong>{totals.protein}</strong></TableCell>
                    <TableCell align="right"><strong>{totals.carbs}</strong></TableCell>
                    <TableCell align="right"><strong>{totals.fat}</strong></TableCell>
                    <TableCell />
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </>
        )}

        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
          <Button
            variant="contained"
            size="large"
            onClick={handleSubmit}
            disabled={foodEntries.length === 0}
          >
            Save Today's Diet
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default DietTracker;