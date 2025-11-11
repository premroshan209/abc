import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Container, Box } from '@mui/material';
import AdminSidebar from '../../components/Admin/AdminSidebar';
import AdminStats from '../../components/Admin/AdminStats';
import TripManagement from '../../components/Admin/TripManagement';
import BookingManagement from '../../components/Admin/BookingManagement';
import UserManagement from '../../components/Admin/UserManagement';

const AdminDashboard = () => {
  return (
    <Box sx={{ display: 'flex' }}>
      <AdminSidebar />
      <Box sx={{ flexGrow: 1, p: 3 }}>
        <Container maxWidth="xl">
          <Routes>
            <Route path="/" element={<AdminStats />} />
            <Route path="/trips" element={<TripManagement />} />
            <Route path="/bookings" element={<BookingManagement />} />
            <Route path="/users" element={<UserManagement />} />
          </Routes>
        </Container>
      </Box>
    </Box>
  );
};

export default AdminDashboard;
