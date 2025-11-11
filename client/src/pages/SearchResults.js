import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  Chip,
  CircularProgress,
  Alert,
  Divider,
  IconButton
} from '@mui/material';
import { Flight, Train, DirectionsBus, AccessTime, LocationOn } from '@mui/icons-material';
import { searchTrips, setSearchParams } from '../store/slices/tripSlice';
import moment from 'moment';

const SearchResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { searchResults, loading, error, searchParams } = useSelector(state => state.trips);
  const [sortBy, setSortBy] = useState('departure');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const searchData = {
      origin: params.get('origin'),
      destination: params.get('destination'),
      date: params.get('date'),
      type: params.get('type'),
      passengers: params.get('passengers')
    };
    
    dispatch(setSearchParams(searchData));
    dispatch(searchTrips(searchData));
  }, [location.search, dispatch]);

  const getTransportIcon = (type) => {
    switch (type) {
      case 'flight': return <Flight color="primary" />;
      case 'train': return <Train color="primary" />;
      case 'bus': return <DirectionsBus color="primary" />;
      default: return null;
    }
  };

  const formatDuration = (departure, arrival) => {
    const start = moment(`${departure.date} ${departure.time}`);
    const end = moment(`${arrival.date} ${arrival.time}`);
    const duration = moment.duration(end.diff(start));
    return `${duration.hours()}h ${duration.minutes()}m`;
  };

  const sortedResults = [...searchResults].sort((a, b) => {
    switch (sortBy) {
      case 'price':
        return (a.price.economy || 0) - (b.price.economy || 0);
      case 'duration':
        const durationA = moment(`${a.arrival.date} ${a.arrival.time}`).diff(moment(`${a.departure.date} ${a.departure.time}`));
        const durationB = moment(`${b.arrival.date} ${b.arrival.time}`).diff(moment(`${b.departure.date} ${b.departure.time}`));
        return durationA - durationB;
      default:
        return moment(`${a.departure.date} ${a.departure.time}`).diff(moment(`${b.departure.date} ${b.departure.time}`));
    }
  });

  if (loading) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      {/* Search Summary */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          {searchParams.origin} → {searchParams.destination}
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          {moment(searchParams.date).format('dddd, MMMM Do YYYY')} • {searchParams.passengers} passenger(s)
        </Typography>
      </Box>

      {/* Sort Options */}
      <Box sx={{ mb: 3, display: 'flex', gap: 1 }}>
        <Button
          variant={sortBy === 'departure' ? 'contained' : 'outlined'}
          onClick={() => setSortBy('departure')}
        >
          Departure Time
        </Button>
        <Button
          variant={sortBy === 'price' ? 'contained' : 'outlined'}
          onClick={() => setSortBy('price')}
        >
          Price
        </Button>
        <Button
          variant={sortBy === 'duration' ? 'contained' : 'outlined'}
          onClick={() => setSortBy('duration')}
        >
          Duration
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {searchResults.length === 0 && !loading ? (
        <Alert severity="info">
          No trips found for your search criteria. Try different dates or destinations.
        </Alert>
      ) : (
        <Grid container spacing={3}>
          {sortedResults.map((trip) => (
            <Grid item xs={12} key={trip._id}>
              <Card sx={{ '&:hover': { boxShadow: 4 } }}>
                <CardContent>
                  <Grid container spacing={2} alignItems="center">
                    {/* Transport Icon & Operator */}
                    <Grid item xs={12} sm={2}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {getTransportIcon(trip.type)}
                        <Box>
                          <Typography variant="subtitle2">
                            {trip.operator?.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {trip.operator?.code}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>

                    {/* Departure */}
                    <Grid item xs={12} sm={2}>
                      <Typography variant="h6">
                        {trip.departure.time}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {trip.origin.city}
                      </Typography>
                      <Typography variant="caption">
                        {trip.origin.airport || trip.origin.station}
                      </Typography>
                    </Grid>

                    {/* Duration */}
                    <Grid item xs={12} sm={2}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="body2" color="text.secondary">
                          {formatDuration(trip.departure, trip.arrival)}
                        </Typography>
                        <Divider sx={{ my: 1 }} />
                        <Typography variant="caption">
                          {trip.type === 'flight' ? 'Non-stop' : 'Direct'}
                        </Typography>
                      </Box>
                    </Grid>

                    {/* Arrival */}
                    <Grid item xs={12} sm={2}>
                      <Typography variant="h6">
                        {trip.arrival.time}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {trip.destination.city}
                      </Typography>
                      <Typography variant="caption">
                        {trip.destination.airport || trip.destination.station}
                      </Typography>
                    </Grid>

                    {/* Price */}
                    <Grid item xs={12} sm={2}>
                      <Typography variant="h6" color="primary">
                        ₹{trip.price.economy}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        per person
                      </Typography>
                    </Grid>

                    {/* Book Button */}
                    <Grid item xs={12} sm={2}>
                      <Button
                        variant="contained"
                        fullWidth
                        onClick={() => navigate(`/trip/${trip._id}`)}
                      >
                        Select
                      </Button>
                    </Grid>
                  </Grid>

                  {/* Amenities */}
                  {trip.amenities && trip.amenities.length > 0 && (
                    <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {trip.amenities.slice(0, 4).map((amenity, index) => (
                        <Chip key={index} label={amenity} size="small" variant="outlined" />
                      ))}
                      {trip.amenities.length > 4 && (
                        <Chip label={`+${trip.amenities.length - 4} more`} size="small" />
                      )}
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default SearchResults;
