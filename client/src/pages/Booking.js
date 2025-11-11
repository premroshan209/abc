import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Box,
  Stepper,
  Step,
  StepLabel,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  Alert,
  CircularProgress
} from '@mui/material';
import { getTripById } from '../store/slices/tripSlice';
import { createBooking, createPaymentOrder, verifyPayment } from '../store/slices/bookingSlice';
import moment from 'moment';

const steps = ['Passenger Details', 'Review & Payment', 'Confirmation'];

const Booking = () => {
  const { tripId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const { selectedTrip, loading: tripLoading } = useSelector(state => state.trips);
  const { currentBooking, paymentOrder, loading: bookingLoading } = useSelector(state => state.bookings);
  
  const [activeStep, setActiveStep] = useState(0);
  const [seatClass] = useState(searchParams.get('class') || 'economy');
  const [passengers, setPassengers] = useState([{
    name: '',
    age: '',
    gender: 'male',
    idType: 'aadhar',
    idNumber: ''
  }]);

  useEffect(() => {
    if (tripId) {
      dispatch(getTripById(tripId));
    }
  }, [dispatch, tripId]);

  const handlePassengerChange = (index, field, value) => {
    const updatedPassengers = [...passengers];
    updatedPassengers[index] = { ...updatedPassengers[index], [field]: value };
    setPassengers(updatedPassengers);
  };

  const addPassenger = () => {
    setPassengers([...passengers, {
      name: '',
      age: '',
      gender: 'male',
      idType: 'aadhar',
      idNumber: ''
    }]);
  };

  const removePassenger = (index) => {
    if (passengers.length > 1) {
      setPassengers(passengers.filter((_, i) => i !== index));
    }
  };

  const validatePassengers = () => {
    return passengers.every(p => p.name && p.age && p.idNumber);
  };

  const handleNext = async () => {
    if (activeStep === 0) {
      if (!validatePassengers()) {
        alert('Please fill all passenger details');
        return;
      }
      setActiveStep(1);
    } else if (activeStep === 1) {
      // Create booking
      const bookingData = {
        tripId,
        passengers,
        seatClass
      };
      
      const result = await dispatch(createBooking(bookingData));
      if (result.type === 'bookings/create/fulfilled') {
        setActiveStep(2);
      }
    }
  };

  const handlePayment = async () => {
    if (!currentBooking) return;

    // Create payment order
    const orderResult = await dispatch(createPaymentOrder(currentBooking._id));
    
    if (orderResult.type === 'bookings/createPaymentOrder/fulfilled') {
      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID,
        amount: paymentOrder.amount,
        currency: paymentOrder.currency,
        name: 'TravelBooking',
        description: `Trip from ${selectedTrip.origin.city} to ${selectedTrip.destination.city}`,
        order_id: paymentOrder.orderId,
        handler: async function (response) {
          const verificationData = {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            bookingId: currentBooking._id
          };
          
          const verifyResult = await dispatch(verifyPayment(verificationData));
          if (verifyResult.type === 'bookings/verifyPayment/fulfilled') {
            navigate('/bookings');
          }
        },
        prefill: {
          name: passengers[0].name,
          email: 'user@example.com'
        },
        theme: {
          color: '#1976d2'
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    }
  };

  if (tripLoading || !selectedTrip) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Container>
    );
  }

  const totalAmount = selectedTrip.price[seatClass] * passengers.length;

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" gutterBottom>
        Complete Your Booking
      </Typography>

      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          {activeStep === 0 && (
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Passenger Details
                </Typography>
                {passengers.map((passenger, index) => (
                  <Box key={index} sx={{ mb: 3, p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                    <Typography variant="subtitle1" gutterBottom>
                      Passenger {index + 1}
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Full Name"
                          value={passenger.name}
                          onChange={(e) => handlePassengerChange(index, 'name', e.target.value)}
                          required
                        />
                      </Grid>
                      <Grid item xs={12} sm={3}>
                        <TextField
                          fullWidth
                          label="Age"
                          type="number"
                          value={passenger.age}
                          onChange={(e) => handlePassengerChange(index, 'age', e.target.value)}
                          required
                        />
                      </Grid>
                      <Grid item xs={12} sm={3}>
                        <FormControl fullWidth>
                          <InputLabel>Gender</InputLabel>
                          <Select
                            value={passenger.gender}
                            label="Gender"
                            onChange={(e) => handlePassengerChange(index, 'gender', e.target.value)}
                          >
                            <MenuItem value="male">Male</MenuItem>
                            <MenuItem value="female">Female</MenuItem>
                            <MenuItem value="other">Other</MenuItem>
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12} sm={4}>
                        <FormControl fullWidth>
                          <InputLabel>ID Type</InputLabel>
                          <Select
                            value={passenger.idType}
                            label="ID Type"
                            onChange={(e) => handlePassengerChange(index, 'idType', e.target.value)}
                          >
                            <MenuItem value="aadhar">Aadhar Card</MenuItem>
                            <MenuItem value="passport">Passport</MenuItem>
                            <MenuItem value="license">Driving License</MenuItem>
                            <MenuItem value="voter">Voter ID</MenuItem>
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="ID Number"
                          value={passenger.idNumber}
                          onChange={(e) => handlePassengerChange(index, 'idNumber', e.target.value)}
                          required
                        />
                      </Grid>
                      <Grid item xs={12} sm={2}>
                        {passengers.length > 1 && (
                          <Button
                            color="error"
                            onClick={() => removePassenger(index)}
                            sx={{ mt: 1 }}
                          >
                            Remove
                          </Button>
                        )}
                      </Grid>
                    </Grid>
                  </Box>
                ))}
                <Button onClick={addPassenger} sx={{ mb: 2 }}>
                  Add Another Passenger
                </Button>
              </CardContent>
            </Card>
          )}

          {activeStep === 1 && (
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Review Your Booking
                </Typography>
                
                {/* Trip Summary */}
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    Trip Details
                  </Typography>
                  <Typography variant="body2">
                    {selectedTrip.origin.city} → {selectedTrip.destination.city}
                  </Typography>
                  <Typography variant="body2">
                    {moment(selectedTrip.departure.date).format('DD MMM YYYY')} at {selectedTrip.departure.time}
                  </Typography>
                  <Typography variant="body2">
                    Class: {seatClass.charAt(0).toUpperCase() + seatClass.slice(1)}
                  </Typography>
                </Box>

                <Divider sx={{ my: 2 }} />

                {/* Passenger Summary */}
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    Passengers
                  </Typography>
                  {passengers.map((passenger, index) => (
                    <Typography key={index} variant="body2">
                      {index + 1}. {passenger.name} ({passenger.age} years, {passenger.gender})
                    </Typography>
                  ))}
                </Box>

                <Button
                  variant="contained"
                  onClick={handlePayment}
                  disabled={bookingLoading}
                  size="large"
                >
                  {bookingLoading ? <CircularProgress size={24} /> : `Pay ₹${totalAmount}`}
                </Button>
              </CardContent>
            </Card>
          )}

          {activeStep === 2 && currentBooking && (
            <Card>
              <CardContent>
                <Alert severity="success" sx={{ mb: 3 }}>
                  Your booking has been confirmed!
                </Alert>
                
                <Typography variant="h6" gutterBottom>
                  Booking Confirmation
                </Typography>
                
                <Typography variant="body2">
                  Booking ID: {currentBooking.bookingId}
                </Typography>
                <Typography variant="body2">
                  Status: {currentBooking.status}
                </Typography>
                
                <Box sx={{ mt: 3 }}>
                  <Button
                    variant="contained"
                    onClick={() => navigate('/bookings')}
                  >
                    View My Bookings
                  </Button>
                </Box>
              </CardContent>
            </Card>
          )}
        </Grid>

        {/* Booking Summary Sidebar */}
        <Grid item xs={12} md={4}>
          <Card sx={{ position: 'sticky', top: 20 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Booking Summary
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2">
                  {selectedTrip.origin.city} → {selectedTrip.destination.city}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {moment(selectedTrip.departure.date).format('DD MMM YYYY')}
                </Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2">
                  Base Price × {passengers.length}
                </Typography>
                <Typography variant="body2">
                  ₹{selectedTrip.price[seatClass] * passengers.length}
                </Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="h6">Total Amount</Typography>
                <Typography variant="h6" color="primary">
                  ₹{totalAmount}
                </Typography>
              </Box>

              {activeStep === 0 && (
                <Button
                  variant="contained"
                  fullWidth
                  sx={{ mt: 2 }}
                  onClick={handleNext}
                >
                  Continue
                </Button>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Booking;
