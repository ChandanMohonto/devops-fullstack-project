import React, { useEffect, useState } from 'react';
import {
  Container, Grid, Card, CardContent, CardActions,
  Typography, Button, TextField, Box, Chip, Alert, Snackbar
} from '@mui/material';
import { productAPI, cartAPI } from '../services/api';
import { useAuth } from '../context/AuthContext.jsx';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch]     = useState('');
  const [snack, setSnack]       = useState({ open: false, msg: '', severity: 'success' });
  const { user } = useAuth();

  const fetchProducts = async () => {
    try {
      const r = await productAPI.getAll(search ? { search } : {});
      setProducts(r.data);
    } catch { setProducts([]); }
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleAddToCart = async (product) => {
    if (!user) { setSnack({ open: true, msg: 'Please login to add to cart', severity: 'warning' }); return; }
    try {
      await cartAPI.add({ productId: product._id, quantity: 1 });
      setSnack({ open: true, msg: `${product.name} added to cart!`, severity: 'success' });
    } catch {
      setSnack({ open: true, msg: 'Failed to add to cart', severity: 'error' });
    }
  };

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">Products</Typography>
      <Box sx={{ mb: 3, display: 'flex', gap: 2 }}>
        <TextField
          label="Search products..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && fetchProducts()}
          size="small" sx={{ width: 300 }}
        />
        <Button variant="contained" onClick={fetchProducts}>Search</Button>
      </Box>
      <Grid container spacing={3}>
        {products.map(p => (
          <Grid item xs={12} sm={6} md={4} key={p._id}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="h6" gutterBottom>{p.name}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{p.description}</Typography>
                <Chip label={p.category} size="small" sx={{ mb: 1 }} />
                <Typography variant="h5" color="primary" fontWeight="bold">${p.price}</Typography>
                <Typography variant="body2" color={p.quantity > 0 ? 'success.main' : 'error.main'}>
                  {p.quantity > 0 ? `${p.quantity} in stock` : 'Out of stock'}
                </Typography>
              </CardContent>
              <CardActions>
                <Button
                  fullWidth variant="contained"
                  disabled={p.quantity === 0}
                  onClick={() => handleAddToCart(p)}
                >
                  Add to Cart
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
        {products.length === 0 && (
          <Grid item xs={12}>
            <Typography color="text.secondary" align="center">No products found.</Typography>
          </Grid>
        )}
      </Grid>
      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack(s => ({ ...s, open: false }))}>
        <Alert severity={snack.severity} onClose={() => setSnack(s => ({ ...s, open: false }))}>{snack.msg}</Alert>
      </Snackbar>
    </Container>
  );
}
