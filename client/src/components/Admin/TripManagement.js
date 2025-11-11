import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert
} from '@mui/material';
import { Add, Edit, Delete, Flight, Train, DirectionsBus } from '@mui/icons-material';
import axios from 'axios';
import moment from 'moment';
import CityAutocomplete from '../common/CityAutocomplete';

const TripManagement = () => {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingTrip, setEditingTrip] = useState(null);
  const [formData, setFormData] = useState({
    type: 'flight',
    operator: { name: '', code: '', logo: '' },
    origin: { city: '', airport: '', station: '', code: '' },
    destination: { city: '', airport: '', station: '', code: '' },
    departure: { date: '', time: '' },
    arrival: { date: '', time: '' },
    duration: '',
    price: { economy: '', business: '', first: '' },
    seats: {
      economy: { total: '', available: '' },
      business: { total: '', available: '' },
      first: { total: '', available: '' }
    },
    amenities: [],
    status: 'active'
  });

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/admin/trips', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTrips(response.data.trips);
    } catch (error) {
      console.error('Error fetching trips:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (trip = null) => {
    if (trip) {
      setEditingTrip(trip);
      setFormData(trip);
    } else {
      setEditingTrip(null);
      setFormData({
        type: 'flight',
        operator: { name: '', code: '', logo: '' },
        origin: { city: '', airport: '', station: '', code: '' },
        destination: { city: '', airport: '', station: '', code: '' },
        departure: { date: '', time: '' },
        arrival: { date: '', time: '' },
        duration: '',
        price: { economy: '', business: '', first: '' },
        seats: {
          economy: { total: '', available: '' },
          business: { total: '', available: '' },
          first: { total: '', available: '' }
        },
        amenities: [],
        status: 'active'
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingTrip(null);
  };

  const handleSubmit = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      if (editingTrip) {
        await axios.put(`/api/admin/trips/${editingTrip._id}`, formData, config);
      } else {
        await axios.post('/api/admin/trips', formData, config);
      }

      fetchTrips();
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving trip:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this trip?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`/api/admin/trips/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchTrips();
      } catch (error) {
        console.error('Error deleting trip:', error);
      }
    }
  };

  const getTransportIcon = (type) => {
    switch (type) {
      case 'flight': return <Flight />;
      case 'train': return <Train />;
      case 'bus': return <DirectionsBus />;
      default: return null;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'cancelled': return 'error';
      case 'delayed': return 'warning';
      default: return 'default';
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Trip Management</Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog()}
        >
          Add New Trip
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Type</TableCell>
              <TableCell>Operator</TableCell>
              <TableCell>Route</TableCell>
              <TableCell>Departure</TableCell>
              <TableCell>Duration</TableCell>
              <TableCell>Price (Economy)</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {trips.map((trip) => (
              <TableRow key={trip._id}>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {getTransportIcon(trip.type)}
                    <Typography sx={{ textTransform: 'capitalize' }}>
                      {trip.type}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{trip.operator?.name}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {trip.operator?.code}
                  </Typography>
                </TableCell>
                <TableCell>
                  {trip.origin.city} → {trip.destination.city}
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {moment(trip.departure.date).format('DD MMM YYYY')}
                  </Typography>
                  <Typography variant="caption">
                    {trip.departure.time}
                  </Typography>
                </TableCell>
                <TableCell>{trip.duration}</TableCell>
                <TableCell>₹{trip.price.economy}</TableCell>
                <TableCell>
                  <Chip
                    label={trip.status}
                    color={getStatusColor(trip.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <IconButton onClick={() => handleOpenDialog(trip)}>
                    <Edit />
                  </IconButton>
                  <IconButton onClick={() => handleDelete(trip._id)}>
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingTrip ? 'Edit Trip' : 'Add New Trip'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Transport Type</InputLabel>
                <Select
                  value={formData.type}
                  label="Transport Type"
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  <MenuItem value="flight">Flight</MenuItem>
                  <MenuItem value="train">Train</MenuItem>
                  <MenuItem value="bus">Bus</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Operator Name"
                value={formData.operator.name}
                onChange={(e) => setFormData({
                  ...formData,
                  operator: { ...formData.operator, name: e.target.value }
                })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <CityAutocomplete
                label="Origin City"
                value={formData.origin.city}
                onChange={(value) => setFormData({
                  ...formData,
                  origin: { ...formData.origin, city: value }
                })}
                type="origin"
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <CityAutocomplete
                label="Destination City"
                value={formData.destination.city}
                onChange={(value) => setFormData({
                  ...formData,
                  destination: { ...formData.destination, city: value }
                })}
                type="destination"
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Departure Date"
                type="date"
                value={formData.departure.date ? moment(formData.departure.date).format('YYYY-MM-DD') : ''}
                onChange={(e) => setFormData({
                  ...formData,
                  departure: { ...formData.departure, date: e.target.value }
                })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Departure Time"
                type="time"
                value={formData.departure.time}
                onChange={(e) => setFormData({
                  ...formData,
                  departure: { ...formData.departure, time: e.target.value }
                })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Arrival Date"
                type="date"
                value={formData.arrival.date ? moment(formData.arrival.date).format('YYYY-MM-DD') : ''}
                onChange={(e) => setFormData({
                  ...formData,
                  arrival: { ...formData.arrival, date: e.target.value }
                })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Arrival Time"
                type="time"
                value={formData.arrival.time}
                onChange={(e) => setFormData({
                  ...formData,
                  arrival: { ...formData.arrival, time: e.target.value }
                })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Operator Code"
                value={formData.operator.code}
                onChange={(e) => setFormData({
                  ...formData,
                  operator: { ...formData.operator, code: e.target.value }
                })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Economy Price"
                type="number"
                value={formData.price.economy}
                onChange={(e) => setFormData({
                  ...formData,
                  price: { ...formData.price, economy: e.target.value }
                })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Economy Seats"
                type="number"
                value={formData.seats.economy.total}
                onChange={(e) => setFormData({
                  ...formData,
                  seats: {
                    ...formData.seats,
                    economy: { 
                      ...formData.seats.economy, 
                      total: e.target.value,
                      available: e.target.value 
                    }
                  }
                })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingTrip ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TripManagement;
