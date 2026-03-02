import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Avatar,
  Box,
  Menu,
  Button,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
  Stack,
} from '@mui/material';

import { IconChevronDown, IconMail, IconUser, IconPower, IconSettings } from '@tabler/icons';
import Scrollbar from 'src/components/custom-scroll/Scrollbar';

const Profile = () => {
  const [anchorEl2, setAnchorEl2] = useState(null);
  const navigate = useNavigate();
  
  // Estado para la información del usuario
  const [userInfo, setUserInfo] = useState({
    name: 'Usuario CERAGEN',
    role: 'Operador',
    email: 'usuario@ceragen.com',
    loginId: 'usuario',
    initials: 'UC',
    lastLogin: null
  });

  // 🔧 FUNCIÓN ESPECÍFICA para tu estructura de datos exacta
  const getUserInfo = () => {
    try {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');
      
      if (token && userData) {
        const data = JSON.parse(userData);
        const user = data.user || data;
        const roles = data.rols || data.roles || [];
        
        // Extraer campos específicos de tu estructura
        const firstName = user.per_names || 'Usuario';
        const lastName = user.per_surnames || 'CERAGEN';
        const fullName = `${firstName} ${lastName}`.trim();
        const email = user.user_mail || 'usuario@ceragen.com';
        const loginId = user.user_login_id || 'usuario';
        const lastLogin = user.user_last_login || null;
        
        // Extraer rol del primer elemento del array rols
        let roleName = 'Operador';
        if (roles.length > 0 && roles[0].rol_name) {
          roleName = roles[0].rol_name;
        }
        
        setUserInfo({
          name: fullName,
          role: roleName,
          email: email,
          loginId: loginId,
          lastLogin: lastLogin,
          initials: getInitials(fullName)
        });
      } else {
        setDefaultUserInfo();
      }
    } catch (error) {
      console.error('❌ [Header] Error:', error);
      setDefaultUserInfo();
    }
  };

  // Función para obtener las iniciales del nombre
  const getInitials = (name) => {
    if (!name) return 'UC';
    
    const words = name.trim().split(' ').filter(word => word.length > 0);
    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase();
    } else if (words.length === 1) {
      return words[0].substring(0, 2).toUpperCase();
    }
    return 'UC';
  };

  // Función para establecer valores por defecto
  const setDefaultUserInfo = () => {
    setUserInfo({
      name: 'Usuario CERAGEN',
      role: 'Operador',
      email: 'usuario@ceragen.com',
      loginId: 'usuario',
      initials: 'UC',
      lastLogin: null
    });
  };

  // Función para formatear fecha
  const formatLastLogin = (dateString) => {
    if (!dateString) return 'No disponible';
    try {
      const date = new Date(dateString);
      return date.toLocaleString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return 'Formato inválido';
    }
  };

  // Manejar apertura del menú
  const handleClick2 = (event) => {
    setAnchorEl2(event.currentTarget);
  };

  // Manejar cierre del menú
  const handleClose2 = () => {
    setAnchorEl2(null);
  };

  // 🔧 Ir a Mi Perfil
  const handleMyProfile = () => {
    handleClose2();
    navigate('/user-profile');
  };

  // 🔧 Función para manejar logout
  const handleLogout = () => {
    try {
      handleClose2();
      
      // Limpiar localStorage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Redirigir al login
      navigate('/auth/login');
    } catch (error) {
      console.error('❌ [Header] Error en logout:', error);
      window.location.href = '/auth/login';
    }
  };

  useEffect(() => {
    getUserInfo();
    
    // Actualizar cuando cambie localStorage
    const handleStorageChange = (e) => {
      if (e.key === 'user' || e.key === 'token') {
        getUserInfo();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  return (
    <Box>
      {/* Botón del perfil */}
      <Button
        variant="text"
        aria-describedby={Boolean(anchorEl2) ? 'profile-menu' : undefined}
        aria-haspopup="true"
        onClick={handleClick2}
        sx={{
          p: 0,
          minWidth: 'auto',
          color: 'text.primary',
          '&:hover': {
            bgcolor: 'transparent'
          }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* Avatar */}
          <Avatar
            sx={{
              width: 35,
              height: 35,
              bgcolor: 'primary.main',
              color: 'white',
              fontWeight: 'bold',
              fontSize: '0.875rem'
            }}
          >
            {userInfo.initials}
          </Avatar>
          
          {/* Información del usuario (solo visible en pantallas grandes) */}
          <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'left' }}>
            <Typography
              variant="subtitle2"
              color="textPrimary"
              sx={{
                fontWeight: 600,
                lineHeight: 1.2,
                fontSize: '0.875rem'
              }}
            >
              {userInfo.name}
            </Typography>
            <Typography
              variant="caption"
              color="textSecondary"
              sx={{
                fontSize: '0.75rem',
                display: 'block',
                lineHeight: 1
              }}
            >
              {userInfo.role}
            </Typography>
          </Box>
          
          {/* Icono de dropdown */}
          <IconChevronDown size={15} />
        </Box>
      </Button>

      {/* Menú desplegable */}
      <Menu
        id="profile-menu"
        anchorEl={anchorEl2}
        keepMounted
        open={Boolean(anchorEl2)}
        onClose={handleClose2}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        sx={{
          '& .MuiMenu-paper': {
            width: 320,
            right: 0,
            top: '70px !important',
          },
        }}
      >
        <Scrollbar sx={{ height: '100%' }}>
          {/* Header del menú con información del usuario */}
          <Box sx={{ p: 3, pb: 2 }}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Avatar
                sx={{
                  width: 50,
                  height: 50,
                  bgcolor: 'primary.main',
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '1.25rem'
                }}
              >
                {userInfo.initials}
              </Avatar>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1rem' }}>
                  {userInfo.name}
                </Typography>
                <Typography variant="body2" color="textSecondary" sx={{ fontSize: '0.875rem' }}>
                  {userInfo.role}
                </Typography>
                <Typography variant="caption" color="textSecondary" sx={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <IconMail size={12} />
                  {userInfo.email}
                </Typography>
                <Typography variant="caption" color="textSecondary" sx={{ fontSize: '0.7rem', display: 'block' }}>
                  Usuario: {userInfo.loginId}
                </Typography>
              </Box>
            </Stack>
            
            {/* Información adicional */}
            {userInfo.lastLogin && (
              <Box sx={{ mt: 2, p: 1, bgcolor: 'grey.100', borderRadius: 1 }}>
                <Typography variant="caption" color="textSecondary" sx={{ fontSize: '0.7rem' }}>
                  Último acceso: {formatLastLogin(userInfo.lastLogin)}
                </Typography>
              </Box>
            )}
          </Box>

          <Divider />

          {/* Opciones del menú */}
          <Box sx={{ p: 1 }}>
            {/* Mi Perfil */}
            <MenuItem
              onClick={handleMyProfile}
              sx={{ py: 2, px: 3, borderRadius: 1, mb: 1 }}
            >
              <ListItemIcon>
                <IconUser size={20} />
              </ListItemIcon>
              <ListItemText>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  Mi Perfil
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  Configuración de cuenta
                </Typography>
              </ListItemText>
            </MenuItem>

            {/* Configuración */}
            <MenuItem
              onClick={handleClose2}
              sx={{ py: 2, px: 3, borderRadius: 1, mb: 1 }}
            >
              <ListItemIcon>
                <IconSettings size={20} />
              </ListItemIcon>
              <ListItemText>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  Configuración
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  Preferencias del sistema
                </Typography>
              </ListItemText>
            </MenuItem>

            <Divider sx={{ my: 1 }} />

            {/* Cerrar Sesión */}
            <MenuItem
              onClick={handleLogout}
              sx={{ 
                py: 2, 
                px: 3, 
                borderRadius: 1,
                color: 'error.main',
                '&:hover': {
                  bgcolor: 'error.lighter'
                }
              }}
            >
              <ListItemIcon>
                <IconPower size={20} color="inherit" />
              </ListItemIcon>
              <ListItemText>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  Cerrar Sesión
                </Typography>
                <Typography variant="caption" color="inherit" sx={{ opacity: 0.7 }}>
                  Salir del sistema
                </Typography>
              </ListItemText>
            </MenuItem>
          </Box>
        </Scrollbar>
      </Menu>
    </Box>
  );
};

export default Profile;