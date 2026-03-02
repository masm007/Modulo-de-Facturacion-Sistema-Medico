import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { Link } from 'react-router-dom';

const CartItems = () => {
  return (
    <Box px={3} textAlign="center" py={4}>
      <Typography variant="h6" mb={2}>
        Función no disponible
      </Typography>
      <Typography variant="body2" color="textSecondary" mb={3}>
        El carrito de compras no está habilitado en el sistema médico
      </Typography>
      <Button 
        component={Link} 
        to="/dashboards/modern" 
        variant="contained"
        size="small"
      >
        Ir al Dashboard
      </Button>
    </Box>
  );
};

export default CartItems;