import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Grid,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Card,
  CardContent
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { Flight, Train, DirectionsBus, SwapHoriz } from '@mui/icons-material';
import CityAutocomplete from '../components/common/CityAutocomplete';

const Home = () => {
  const navigate = useNavigate();
  const [searchData, setSearchData] = useState({
    origin: '',
    destination: '',
    date: new Date(),
    type: 'all',
    passengers: 1
  });

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchData.origin || !searchData.destination) {
      alert('Please select both origin and destination');
      return;
    }
    
    if (searchData.origin === searchData.destination) {
      alert('Origin and destination cannot be the same');
      return;
    }
    
    const queryParams = new URLSearchParams({
      origin: searchData.origin,
      destination: searchData.destination,
      date: searchData.date.toISOString().split('T')[0],
      type: searchData.type,
      passengers: searchData.passengers.toString()
    });
    navigate(`/search?${queryParams}`);
  };

  const handleSwapLocations = () => {
    setSearchData(prev => ({
      ...prev,
      origin: prev.destination,
      destination: prev.origin
    }));
  };

  const handleOriginChange = (value) => {
    setSearchData(prev => ({ ...prev, origin: value }));
  };

  const handleDestinationChange = (value) => {
    setSearchData(prev => ({ ...prev, destination: value }));
  };

  return (
    <Container maxWidth="lg">
      {/* Hero Section */}
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <Typography variant="h2" component="h1" gutterBottom>
          Book Your Journey
        </Typography>
        <Typography variant="h5" color="text.secondary" gutterBottom>
          Flights, Trains, and Buses - All in One Place
        </Typography>
      </Box>

      {/* Search Form */}
      <Paper elevation={3} sx={{ p: 4, mb: 6 }}>
        <form onSubmit={handleSearch}>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={3}>
              <CityAutocomplete
                label="From"
                value={searchData.origin}
                onChange={handleOriginChange}
                type="origin"
                placeholder="Enter departure city"
                required
              />
            </Grid>
            
            <Grid item xs={12} md="auto" sx={{ display: 'flex', justifyContent: 'center' }}>
              <Button
                onClick={handleSwapLocations}
                disabled={!searchData.origin && !searchData.destination}
                sx={{ 
                  minWidth: 'auto', 
                  p: 1,
                  '&:hover': { backgroundColor: 'action.hover' }
                }}
              >
                <SwapHoriz />
              </Button>
            </Grid>
            
            <Grid item xs={12} md={3}>
              <CityAutocomplete
                label="To"
                value={searchData.destination}
                onChange={handleDestinationChange}
                type="destination"
                placeholder="Enter destination city"
                required
              />
            </Grid>
            
            <Grid item xs={12} md={2}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Date"
                  value={searchData.date}
                  onChange={(newDate) => setSearchData({ ...searchData, date: newDate })}
                  slotProps={{ 
                    textField: { 
                      fullWidth: true,
                      required: true 
                    } 
                  }}
                  minDate={new Date()}
                />
              </LocalizationProvider>
            </Grid>
            
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Transport</InputLabel>
                <Select
                  value={searchData.type}
                  label="Transport"
                  onChange={(e) => setSearchData({ ...searchData, type: e.target.value })}
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="flight">Flight</MenuItem>
                  <MenuItem value="train">Train</MenuItem>
                  <MenuItem value="bus">Bus</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={1}>
              <TextField
                fullWidth
                label="Passengers"
                type="number"
                value={searchData.passengers}
                onChange={(e) => setSearchData({ ...searchData, passengers: parseInt(e.target.value) })}
                inputProps={{ min: 1, max: 9 }}
              />
            </Grid>
            
            <Grid item xs={12} md={1}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                sx={{ height: 56 }}
              >
                Search
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>

      {/* Transport Types */}
      <Box sx={{ mb: 6 }}>
        <Typography variant="h4" component="h2" gutterBottom align="center">
          Choose Your Transport
        </Typography>
        <Grid container spacing={4}>
          <Grid item xs={12} md={4}>
            <Card sx={{ textAlign: 'center', p: 2 }}>
              <Flight sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                Flights
              </Typography>
              <Typography color="text.secondary">
                Fast and comfortable air travel to your destination
              </Typography>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card sx={{ textAlign: 'center', p: 2 }}>
              <Train sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                Trains
              </Typography>
              <Typography color="text.secondary">
                Scenic routes and affordable travel across the country
              </Typography>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card sx={{ textAlign: 'center', p: 2 }}>
              <DirectionsBus sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                Buses
              </Typography>
              <Typography color="text.secondary">
                Budget-friendly travel with extensive network coverage
              </Typography>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
};

export default Home;
