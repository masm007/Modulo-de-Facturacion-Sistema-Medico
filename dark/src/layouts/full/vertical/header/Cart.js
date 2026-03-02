import React, { useState } from 'react';
import { IconShoppingCart, IconX } from '@tabler/icons';
import { Box, Typography, Badge, Drawer, IconButton, Button, Stack } from '@mui/material';
import { Link } from 'react-router-dom';
import CartItems from './CartItems';

const Cart = () => {
  const [showDrawer, setShowDrawer] = useState(false);
  
  const handleDrawerClose = () => {
    setShowDrawer(false);
  };

  const cartContent = (
    <Box>
      <CartItems />
    </Box>
  );

  return (
    <Box>
      <IconButton
        size="large"
        color="inherit"
        onClick={() => setShowDrawer(true)}
        sx={{
          ...(showDrawer && {
            color: 'primary.main',
          }),
        }}
      >
        <Badge color="error" badgeContent={0}>
          <IconShoppingCart size="21" stroke="1.5" />
        </Badge>
      </IconButton>
      
      {/* Cart Sidebar */}
      <Drawer
        anchor="right"
        open={showDrawer}
        onClose={() => setShowDrawer(false)}
        PaperProps={{ sx: { maxWidth: '500px' } }}
      >
        <Box display="flex" alignItems="center" p={3} pb={0} justifyContent="space-between">
          <Typography variant="h5" fontWeight="500">
            Notificaciones
          </Typography>
          <Box>
            <IconButton
              color="inherit"
              sx={{
                color: (theme) => theme.palette.grey.A200,
              }}
              onClick={handleDrawerClose}
            >
              <IconX size="1rem" />
            </IconButton>
          </Box>
        </Box>

        {cartContent}
        
        {/* Footer del drawer */}
        <Box px={3} mt={2}>
          <Button 
            component={Link} 
            to="/dashboards/modern" 
            variant="contained" 
            fullWidth
          >
            Ir al Dashboard
          </Button>
        </Box>
      </Drawer>
    </Box>
  );
};

export default Cart;