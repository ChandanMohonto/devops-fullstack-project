import React, { useEffect, useState } from 'react';
import { Container, Typography, Paper, Box, Chip, Alert, Divider } from '@mui/material';
import { orderAPI } from '../services/api';

const statusColor = { pending: 'warning', confirmed: 'info', shipped: 'primary', delivered: 'success', cancelled: 'error' };

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderAPI.getAll()
      .then(r => setOrders(r.data.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Container sx={{ py: 4 }}><Typography>Loading orders...</Typography></Container>;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">My Orders</Typography>
      {orders.length === 0 ? (
        <Alert severity="info">No orders yet.</Alert>
      ) : (
        orders.map(order => (
          <Paper key={order._id} sx={{ p: 3, mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="subtitle2" color="text.secondary">
                Order #{order._id.slice(-8).toUpperCase()}
              </Typography>
              <Chip label={order.status} color={statusColor[order.status] || 'default'} size="small" />
            </Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {new Date(order.createdAt).toLocaleDateString()}
            </Typography>
            <Divider sx={{ my: 1 }} />
            {order.items.map((item, i) => (
              <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5 }}>
                <Typography>{item.name} × {item.quantity}</Typography>
                <Typography>${(item.price * item.quantity).toFixed(2)}</Typography>
              </Box>
            ))}
            <Divider sx={{ my: 1 }} />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Typography fontWeight="bold">Total: ${order.totalAmount?.toFixed(2)}</Typography>
            </Box>
          </Paper>
        ))
      )}
    </Container>
  );
}
