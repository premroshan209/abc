import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  Box,
  Chip,
  Button,
  CircularProgress,
  Alert,
  Divider
} from '@mui/material';
import { Flight, Train, DirectionsBus, Person } from '@mui/icons-material';
import { getUserBookings, cancelBooking } from '../store/slices/bookingSlice';
import moment from 'moment';

const BookingHistory = () => {
  const dispatch = useDispatch();
  const { bookings, loading } = useSelector(state => state.bookings);

  useEffect(() => {
    dispatch(getUserBookings());
  }, [dispatch]);

  const getTransportIcon = (type) => {
    switch (type) {
      case 'flight': return <Flight color="primary" />;
      case 'train': return <Train color="primary" />;
      case 'bus': return <DirectionsBus color="primary" />;
      default: return null;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return 'success';
      case 'cancelled': return 'error';
      case 'completed': return 'info';
      default: return 'default';
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'pending': return 'warning';
      case 'failed': return 'error';
      default: return 'default';
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      await dispatch(cancelBooking(bookingId));
    }
  };

  if (loading) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" gutterBottom>
        My Bookings
      </Typography>

      {bookings.length === 0 ? (
        <Alert severity="info">
          You haven't made any bookings yet. Start planning your next trip!
        </Alert>
      ) : (
        <Grid container spacing={3}>
          {bookings.map((booking) => (
            <Grid item xs={12} key={booking._id}>
              <Card>
                <CardContent>
                  <Grid container spacing={3} alignItems="center">
                    {/* Transport Info */}
                    <Grid item xs={12} sm={3}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {getTransportIcon(booking.trip.type)}
                        <Box>
                          <Typography variant="h6">
                            {booking.trip.origin.city} → {booking.trip.destination.city}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {moment(booking.trip.departure.date).format('DD MMM YYYY')} at {booking.trip.departure.time}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>

                    {/* Booking Details */}
                    <Grid item xs={12} sm={3}>
                      <Typography variant="body2" color="text.secondary">
                        Booking ID
                      </Typography>
                      <Typography variant="body1" fontWeight="bold">
                        {booking.bookingId}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Passengers: {booking.passengers.length}
                      </Typography>
                    </Grid>

                    {/* Status */}
                    <Grid item xs={12} sm={2}>
                      <Chip
                        label={booking.status}
                        color={getStatusColor(booking.status)}
                        sx={{ mb: 1 }}
                      />
                      <br />
                      <Chip
                        label={`Payment: ${booking.payment.status}`}
                        color={getPaymentStatusColor(booking.payment.status)}
                        size="small"
                      />
                    </Grid>

                    {/* Amount */}
                    <Grid item xs={12} sm={2}>
                      <Typography variant="h6" color="primary">
                        ₹{booking.totalAmount}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Amount
                      </Typography>
                    </Grid>

                    {/* Actions */}
                    <Grid item xs={12} sm={2}>
                      {booking.status === 'confirmed' && (
                        <Button
                          variant="outlined"
                          color="error"
                          size="small"
                          onClick={() => handleCancelBooking(booking._id)}
                        >
                          Cancel
                        </Button>
                      )}
                    </Grid>
                  </Grid>

                  <Divider sx={{ my: 2 }} />

                  {/* Passenger Details */}
                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      Passengers:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {booking.passengers.map((passenger, index) => (
                        <Chip
                          key={index}
                          icon={<Person />}
                          label={`${passenger.name} (${passenger.age})`}
                          variant="outlined"
                          size="small"
                        />
                      ))}
                    </Box>
                  </Box>

                  {/* Booking Date */}
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="caption" color="text.secondary">
                      Booked on: {moment(booking.createdAt).format('DD MMM YYYY, hh:mm A')}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default BookingHistory;
