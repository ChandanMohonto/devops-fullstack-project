import React, { useEffect, useState } from 'react';
import {
  Container, Typography, Paper, Box, Button,
  IconButton, Divider, Alert
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import { cartAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Cart() {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const nav = useNavigate();

  const fetchCart = async () => {
    try {
      const r = await cartAPI.get();
      setCart(r.data.cart || []);
    } catch { setCart([]); } finally { setLoading(false); }
  };

  useEffect(() => { fetchCart(); }, []);

  const update = async (productId, quantity) => {
    await cartAPI.update(productId, { quantity });
    fetchCart();
  };

  const remove = async (productId) => {
    await cartAPI.remove(productId);
    fetchCart();
  };

  const total = cart.reduce((s, i) => s + (i.product?.price || 0) * i.quantity, 0);

  if (loading) return <Container sx={{ py: 4 }}><Typography>Loading cart...</Typography></Container>;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">Your Cart</Typography>
      {cart.length === 0 ? (
        <Alert severity="info">Your cart is empty. <Button onClick={() => nav('/')}>Shop now</Button></Alert>
      ) : (
        <>
          {cart.map(item => (
            <Paper key={item.product?._id} sx={{ p: 2, mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="h6">{item.product?.name}</Typography>
                  <Typography color="primary" fontWeight="bold">${item.product?.price}</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <IconButton size="small" onClick={() => update(item.product?._id, item.quantity - 1)}>
                    <RemoveIcon />
                  </IconButton>
                  <Typography sx={{ minWidth: 24, textAlign: 'center' }}>{item.quantity}</Typography>
                  <IconButton size="small" onClick={() => update(item.product?._id, item.quantity + 1)}>
                    <AddIcon />
                  </IconButton>
                </Box>
                <Typography fontWeight="bold" sx={{ minWidth: 80, textAlign: 'right' }}>
                  ${((item.product?.price || 0) * item.quantity).toFixed(2)}
                </Typography>
                <IconButton color="error" onClick={() => remove(item.product?._id)}>
                  <DeleteIcon />
                </IconButton>
              </Box>
            </Paper>
          ))}
          <Divider sx={{ my: 2 }} />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h5" fontWeight="bold">Total: ${total.toFixed(2)}</Typography>
            <Button variant="contained" size="large" onClick={() => nav('/checkout')}>
              Proceed to Checkout
            </Button>
          </Box>
        </>
      )}
    </Container>
  );
}
