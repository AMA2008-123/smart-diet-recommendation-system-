import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Box,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import { ExpandMore as ExpandMoreIcon } from '@mui/icons-material';
import { recommendationService } from '../services/api';

const History = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await recommendationService.getHistory();
      setHistory(response.data);
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setLoading(false);
    }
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
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          Recommendation History
        </Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
          View all your past diet recommendations
        </Typography>

        {history.length === 0 ? (
          <Typography variant="body1" color="textSecondary" align="center">
            No recommendations yet. Generate your first recommendation!
          </Typography>
        ) : (
          history.map((rec) => (
            <Accordion key={rec.id}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="subtitle1">
                      Recommendation from {new Date(rec.generated_at).toLocaleDateString()}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {new Date(rec.generated_at).toLocaleTimeString()}
                    </Typography>
                  </Box>
                  <Chip 
                    label={`${rec.daily_calorie_target} kcal/day`} 
                    color="primary" 
                    size="small" 
                  />
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Metric</TableCell>
                        <TableCell align="right">Value</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      <TableRow>
                        <TableCell>Daily Calorie Target</TableCell>
                        <TableCell align="right">{rec.daily_calorie_target} kcal</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Protein Target</TableCell>
                        <TableCell align="right">{rec.protein_target} g</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Carbs Target</TableCell>
                        <TableCell align="right">{rec.carbs_target} g</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Fat Target</TableCell>
                        <TableCell align="right">{rec.fat_target} g</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              </AccordionDetails>
            </Accordion>
          ))
        )}
      </Paper>
    </Container>
  );
};

export default History;