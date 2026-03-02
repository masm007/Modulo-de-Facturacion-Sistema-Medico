import React, { useEffect, useState } from 'react';
import { Box, Avatar, Typography, IconButton, Tooltip, useMediaQuery } from '@mui/material';
import { useSelector } from 'react-redux';
import { IconPower } from '@tabler/icons';
import { useNavigate } from 'react-router-dom';

export const Profile = () => {
  const customizer = useSelector((state) => state.customizer);
  const lgUp = useMediaQuery((theme) => theme.breakpoints.up('lg'));
  const hideMenu = lgUp ? customizer.isCollapse && !customizer.isSidebarHover : '';
  const navigate = useNavigate();
  
  // Estado para la información del usuario
  const [userInfo, setUserInfo] = useState({
    name: 'Usuario',
    role: 'Sistema',
    email: 'user@ceragen.com',
    initials: 'U',
    loginId: 'usuario'
  });

  // 🔧 FUNCIÓN ESPECÍFICA para tu estructura de datos exacta
  const getUserInfo = () => {
    try {
      console.log('🔍 [Sidebar] Obteniendo datos del usuario...');
      
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');
      
      console.log('🔍 [Sidebar] Token:', !!token);
      console.log('🔍 [Sidebar] UserData exists:', !!userData);
      
      if (token && userData) {
        const data = JSON.parse(userData);
        console.log('🔍 [Sidebar] Datos completos:', data);
        
        // 🎯 EXTRACCIÓN ESPECÍFICA según tu estructura
        const user = data.user || data; // A veces está anidado
        const roles = data.rols || data.roles || [];
        
        console.log('🔍 [Sidebar] User object:', user);
        console.log('🔍 [Sidebar] Roles array:', roles);
        
        // Extraer campos específicos de tu estructura
        const firstName = user.per_names || 'Usuario';
        const lastName = user.per_surnames || 'CERAGEN';
        const fullName = `${firstName} ${lastName}`.trim();
        const email = user.user_mail || 'usuario@ceragen.com';
        const loginId = user.user_login_id || 'usuario';
        
        // Extraer rol del primer elemento del array rols
        let roleName = 'Operador';
        if (roles.length > 0 && roles[0].rol_name) {
          roleName = roles[0].rol_name;
        }
        
        const extractedInfo = {
          name: fullName,
          role: roleName,
          email: email,
          loginId: loginId,
          initials: getInitials(fullName)
        };
        
        console.log('✅ [Sidebar] Datos extraídos:', extractedInfo);
        setUserInfo(extractedInfo);
        
      } else {
        console.log('⚠️ [Sidebar] No hay datos del usuario');
        setDefaultUserInfo();
      }
    } catch (error) {
      console.error('❌ [Sidebar] Error:', error);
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
      initials: 'UC'
    });
  };

  // 🔧 Función para manejar logout
  const handleLogout = () => {
    try {
      console.log('🚪 [Sidebar] Cerrando sesión...');
      
      // Limpiar localStorage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      console.log('✅ [Sidebar] Datos limpiados');
      
      // Redirigir al login
      navigate('/auth/login');
    } catch (error) {
      console.error('❌ [Sidebar] Error en logout:', error);
      window.location.href = '/auth/login';
    }
  };

  useEffect(() => {
    getUserInfo();
    
    // Actualizar cuando cambie localStorage
    const handleStorageChange = (e) => {
      if (e.key === 'user' || e.key === 'token') {
        console.log('🔄 [Sidebar] Cambio detectado en localStorage');
        getUserInfo();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  return (
    <Box
      display="flex"
      alignItems="center"
      gap={2}
      sx={{ 
        m: 3, 
        p: 2, 
        bgcolor: 'secondary.light', 
        borderRadius: 1,
        border: '1px solid',
        borderColor: 'primary.light'
      }}
    >
      {!hideMenu ? (
        <>
          {/* Avatar con iniciales */}
          <Avatar
            sx={{
              width: 40,
              height: 40,
              bgcolor: 'primary.main',
              color: 'white',
              fontWeight: 'bold',
              fontSize: '0.875rem'
            }}
          >
            {userInfo.initials}
          </Avatar>
          
          {/* Información del usuario */}
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography
              variant="h6"
              color="textPrimary"
              sx={{
                fontSize: '0.875rem',
                fontWeight: 600,
                lineHeight: 1.2,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
              title={`${userInfo.name} (${userInfo.loginId})`}
            >
              {userInfo.name}
            </Typography>
            <Typography
              variant="caption"
              color="textSecondary"
              sx={{
                fontSize: '0.75rem',
                display: 'block',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
              title={userInfo.role}
            >
              {userInfo.role}
            </Typography>
          </Box>
          
          {/* Botón de logout */}
          <Tooltip title={`Cerrar Sesión - ${userInfo.loginId}`}>
            <IconButton
              size="small"
              color="primary"
              onClick={handleLogout}
              sx={{
                '&:hover': {
                  bgcolor: 'error.light',
                  color: 'error.main'
                }
              }}
            >
              <IconPower size={18} />
            </IconButton>
          </Tooltip>
        </>
      ) : (
        /* Vista colapsada */
        <Tooltip title={`${userInfo.name} (${userInfo.loginId}) - ${userInfo.role}`}>
          <Avatar
            sx={{
              width: 32,
              height: 32,
              bgcolor: 'primary.main',
              color: 'white',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
            onClick={() => console.log('User info:', userInfo)}
          >
            {userInfo.initials}
          </Avatar>
        </Tooltip>
      )}
    </Box>
  );
};