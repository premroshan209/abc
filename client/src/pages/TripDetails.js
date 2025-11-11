import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import {
  Flight,
  Train,
  DirectionsBus,
  AccessTime,
  LocationOn,
  EventSeat,
  Wifi,
  Restaurant,
  LocalMovies,
  AcUnit
} from '@mui/icons-material';
import { getTripById } from '../store/slices/tripSlice';
import moment from 'moment';

const TripDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { selectedTrip, loading, error } = useSelector(state => state.trips);
  const { isAuthenticated } = useSelector(state => state.auth);
  const [selectedClass, setSelectedClass] = useState('economy');

  useEffect(() => {
    dispatch(getTripById(id));
  }, [dispatch, id]);

  const getTransportIcon = (type) => {
    switch (type) {
      case 'flight': return <Flight color="primary" sx={{ fontSize: 40 }} />;
      case 'train': return <Train color="primary" sx={{ fontSize: 40 }} />;
      case 'bus': return <DirectionsBus color="primary" sx={{ fontSize: 40 }} />;
      default: return null;
    }
  };

  const getAmenityIcon = (amenity) => {
    const amenityLower = amenity.toLowerCase();
    if (amenityLower.includes('wifi')) return <Wifi />;
    if (amenityLower.includes('food') || amenityLower.includes('meal')) return <Restaurant />;
    if (amenityLower.includes('entertainment')) return <LocalMovies />;
    if (amenityLower.includes('ac')) return <AcUnit />;
    return <EventSeat />;
  };

  const formatDuration = (departure, arrival) => {
    const start = moment(`${departure.date} ${departure.time}`);
    const end = moment(`${arrival.date} ${arrival.time}`);
    const duration = moment.duration(end.diff(start));
    return `${duration.hours()}h ${duration.minutes()}m`;
  };

  const handleBookNow = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    navigate(`/booking/${id}?class=${selectedClass}`);
  };

  if (loading) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error || !selectedTrip) {
    return (
      <Container sx={{ py: 4 }}>
        <Alert severity="error">
          {error || 'Trip not found'}
        </Alert>
      </Container>
    );
  }

  const availableClasses = Object.keys(selectedTrip.price).filter(
    className => selectedTrip.price[className] && selectedTrip.seats[className]?.available > 0
  );

  return (
    <Container maxWidth="lg">
      {/* Trip Header */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} sm={2}>
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                {getTransportIcon(selectedTrip.type)}
                <Typography variant="h6" sx={{ mt: 1 }}>
                  {selectedTrip.operator?.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedTrip.operator?.code}
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} sm={3}>
              <Box>
                <Typography variant="h4">{selectedTrip.departure.time}</Typography>
                <Typography variant="h6">{selectedTrip.origin.city}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedTrip.origin.airport || selectedTrip.origin.station}
                </Typography>
                <Typography variant="caption">
                  {moment(selectedTrip.departure.date).format('DD MMM YYYY')}
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} sm={2}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="body1" color="text.secondary">
                  {formatDuration(selectedTrip.departure, selectedTrip.arrival)}
                </Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="caption">
                  {selectedTrip.type === 'flight' ? 'Non-stop' : 'Direct'}
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} sm={3}>
              <Box>
                <Typography variant="h4">{selectedTrip.arrival.time}</Typography>
                <Typography variant="h6">{selectedTrip.destination.city}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedTrip.destination.airport || selectedTrip.destination.station}
                </Typography>
                <Typography variant="caption">
                  {moment(selectedTrip.arrival.date).format('DD MMM YYYY')}
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} sm={2}>
              <Chip
                label={selectedTrip.status}
                color={selectedTrip.status === 'active' ? 'success' : 'warning'}
                sx={{ mb: 1 }}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        {/* Trip Info */}
        <Grid item xs={12} md={8}>
          {/* Amenities */}
          {selectedTrip.amenities && selectedTrip.amenities.length > 0 && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Amenities
                </Typography>
                <List>
                  {selectedTrip.amenities.map((amenity, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        {getAmenityIcon(amenity)}
                      </ListItemIcon>
                      <ListItemText primary={amenity} />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          )}

          {/* Seat Availability */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Seat Availability
              </Typography>
              <Grid container spacing={2}>
                {Object.entries(selectedTrip.seats).map(([className, seatInfo]) => (
                  <Grid item xs={12} sm={4} key={className}>
                    <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                      <Typography variant="subtitle1" sx={{ textTransform: 'capitalize' }}>
                        {className}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Available: {seatInfo.available}/{seatInfo.total}
                      </Typography>
                      {selectedTrip.price[className] && (
                        <Typography variant="h6" color="primary">
                          ₹{selectedTrip.price[className]}
                        </Typography>
                      )}
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Booking Panel */}
        <Grid item xs={12} md={4}>
          <Card sx={{ position: 'sticky', top: 20 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Book This Trip
              </Typography>

              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Select Class</InputLabel>
                <Select
                  value={selectedClass}
                  label="Select Class"
                  onChange={(e) => setSelectedClass(e.target.value)}
                >
                  {availableClasses.map((className) => (
                    <MenuItem key={className} value={className}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                        <Typography sx={{ textTransform: 'capitalize' }}>
                          {className}
                        </Typography>
                        <Typography color="primary">
                          ₹{selectedTrip.price[className]}
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Price per person
                </Typography>
                <Typography variant="h4" color="primary">
                  ₹{selectedTrip.price[selectedClass]}
                </Typography>
              </Box>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {selectedTrip.seats[selectedClass]?.available} seats available
              </Typography>

              <Button
                variant="contained"
                size="large"
                fullWidth
                onClick={handleBookNow}
                disabled={!selectedTrip.seats[selectedClass]?.available}
              >
                {isAuthenticated ? 'Book Now' : 'Login to Book'}
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default TripDetails;
