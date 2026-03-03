import React, { useState } from 'react';
import { Container, Paper, Typography, TextField, Button, Box, Alert } from '@mui/material';
import { orderAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Checkout() {
  const [address, setAddress] = useState({ street: '', city: '', country: '' });
  const [msg, setMsg] = useState(null);
  const nav = useNavigate();

  const handleOrder = async e => {
    e.preventDefault();
    try {
      await orderAPI.create({ shippingAddress: address });
      setMsg({ type: 'success', text: 'Order placed successfully!' });
      setTimeout(() => nav('/orders'), 2000);
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to place order' });
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom fontWeight="bold">Checkout</Typography>
        {msg && <Alert severity={msg.type} sx={{ mb: 2 }}>{msg.text}</Alert>}
        <Box component="form" onSubmit={handleOrder} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField label="Street Address" required value={address.street}
            onChange={e => setAddress(a => ({ ...a, street: e.target.value }))} />
          <TextField label="City" required value={address.city}
            onChange={e => setAddress(a => ({ ...a, city: e.target.value }))} />
          <TextField label="Country" required value={address.country}
            onChange={e => setAddress(a => ({ ...a, country: e.target.value }))} />
          <Button type="submit" variant="contained" size="large">Place Order</Button>
          <Button variant="outlined" onClick={() => nav('/cart')}>Back to Cart</Button>
        </Box>
      </Paper>
    </Container>
  );
}
