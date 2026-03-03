import React from 'react';
import { AppBar, Toolbar, Typography, Button, Badge, Box, IconButton } from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  const handleLogout = () => { logout(); nav('/'); };

  return (
    <AppBar position="sticky">
      <Toolbar>
        <Typography variant="h6" sx={{ cursor: 'pointer', flexGrow: 0, mr: 3 }} onClick={() => nav('/')}>
          🛒 ShopFlow
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
        <Button color="inherit" onClick={() => nav('/')}>Products</Button>
        {user ? (
          <>
            <Button color="inherit" onClick={() => nav('/orders')}>My Orders</Button>
            <IconButton color="inherit" onClick={() => nav('/cart')}>
              <Badge badgeContent={0} color="secondary"><ShoppingCartIcon /></Badge>
            </IconButton>
            <Typography sx={{ mx: 1 }}>{user.name}</Typography>
            <Button color="inherit" onClick={handleLogout}>Logout</Button>
          </>
        ) : (
          <>
            <Button color="inherit" onClick={() => nav('/login')}>Login</Button>
            <Button color="inherit" onClick={() => nav('/register')}>Register</Button>
          </>
        )}
      </Toolbar>
    </AppBar>
  );
}
