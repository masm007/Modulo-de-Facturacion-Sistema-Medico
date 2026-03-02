import React, { useState, useEffect } from 'react';
import { 
  Button, 
  Stack, 
  Alert, 
  CircularProgress, 
  Typography,
  Box,
  InputAdornment,
  IconButton
} from '@mui/material';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { IconEye, IconEyeOff } from '@tabler/icons';

import CustomTextField from '../../../components/forms/theme-elements/CustomTextField';
import CustomFormLabel from '../../../components/forms/theme-elements/CustomFormLabel';

const AuthResetPassword = () => {
  const { token } = useParams(); // Token desde la URL
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('info');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isValidToken, setIsValidToken] = useState(null);
  const [userEmail, setUserEmail] = useState('');

  // Verificar y decodificar token al cargar
  useEffect(() => {
    if (!token) {
      setMessage('Token de recuperación no válido o expirado');
      setMessageType('error');
      setIsValidToken(false);
      return;
    }

    try {
      // Decodificar el token base64 enviado desde el backend
      const decodedToken = atob(token);
      const tokenData = JSON.parse(decodedToken);
      
      if (tokenData.email) {
        setUserEmail(tokenData.email);
        setIsValidToken(true);
        console.log('✅ Token válido para:', tokenData.email);
      } else {
        throw new Error('Email no encontrado en token');
      }
    } catch (err) {
      console.error('❌ Error decodificando token:', err);
      setMessage('Token inválido o corrupto');
      setMessageType('error');
      setIsValidToken(false);
    }
  }, [token]);

  // Manejar cambios en inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Validar contraseñas
  const validatePasswords = () => {
    if (!formData.password) {
      return 'La contraseña es requerida';
    }
    if (formData.password.length < 4) {
      return 'La contraseña debe tener al menos 4 caracteres';
    }
    if (formData.password !== formData.confirmPassword) {
      return 'Las contraseñas no coinciden';
    }
    return null;
  };

  // 🔐 FUNCIÓN: Cambiar contraseña
  const handleResetPassword = async (e) => {
    e.preventDefault();

    const validationError = validatePasswords();
    if (validationError) {
      setMessage(validationError);
      setMessageType('error');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      console.log('🔐 Cambiando contraseña para email:', userEmail);

      const response = await fetch('http://127.0.0.1:5000/security/change-password', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          user_mail: userEmail,
          user_password: formData.password
        })
      });

      console.log('📡 Status de respuesta:', response.status);
      
      const data = await response.json();
      console.log('📋 Respuesta del backend:', data);

      if (data.result) {
        // ✅ Contraseña cambiada exitosamente
        setMessage('¡Contraseña cambiada exitosamente! Redirigiendo al login...');
        setMessageType('success');
        
        // Redirigir al login después de 3 segundos
        setTimeout(() => {
          navigate('/auth/login');
        }, 3000);
        
        console.log('✅ Contraseña cambiada exitosamente');
      } else {
        // ❌ Error al cambiar contraseña
        setMessage(data.message || 'Error al cambiar la contraseña. Inténtalo de nuevo.');
        setMessageType('error');
        console.log('❌ Error:', data.message);
      }
    } catch (error) {
      console.error('🚨 Error de conexión:', error);
      setMessage('Error de conexión. Verifique que el servidor esté ejecutándose.');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  // Si no hay token válido
  if (isValidToken === false) {
    return (
      <Box textAlign="center">
        <Typography variant="h5" fontWeight="700" mb={2} color="error.main">
          🚫 Enlace Inválido
        </Typography>
        
        <Alert severity="error" sx={{ mb: 3 }}>
          El enlace de recuperación no es válido o ha expirado.
        </Alert>
        
        <Typography color="textSecondary" variant="body2" mb={3}>
          Los enlaces de recuperación expiran después de 15 minutos por seguridad. 
          Solicita un nuevo enlace para continuar.
        </Typography>

        <Stack spacing={2}>
          <Button 
            color="primary" 
            variant="contained"
            size="large" 
            fullWidth
            component={Link} 
            to="/auth/forgot-password"
          >
            Solicitar Nuevo Enlace
          </Button>

          <Button 
            color="primary" 
            size="large" 
            fullWidth
            component={Link} 
            to="/auth/login"
            variant="outlined"
          >
            Volver al Login
          </Button>
        </Stack>
      </Box>
    );
  }

  // Si el token está siendo verificado
  if (isValidToken === null) {
    return (
      <Box textAlign="center">
        <CircularProgress size={40} />
        <Typography variant="body2" mt={2}>
          Verificando enlace de recuperación...
        </Typography>
      </Box>
    );
  }

  return (
    <>
      <Typography variant="h5" fontWeight="700" mb={2}>
        🔐 Restablecer Contraseña
      </Typography>
      
      <Typography color="textSecondary" variant="body2" mb={1}>
        Crear nueva contraseña para: <strong>{userEmail}</strong>
      </Typography>
      
      <Typography color="textSecondary" variant="caption" mb={3} display="block">
        Ingresa tu nueva contraseña para completar la recuperación.
      </Typography>

      {/* Mostrar mensaje si existe */}
      {message && (
        <Alert severity={messageType} sx={{ mb: 2 }}>
          {message}
        </Alert>
      )}

      <form onSubmit={handleResetPassword}>
        <Stack spacing={3}>
          <Box>
            <CustomFormLabel htmlFor="password">
              Nueva Contraseña
            </CustomFormLabel>
            <CustomTextField
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              variant="outlined"
              fullWidth
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
              placeholder="Mínimo 4 caracteres"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      size="small"
                    >
                      {showPassword ? <IconEyeOff size={20} /> : <IconEye size={20} />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
          </Box>

          <Box>
            <CustomFormLabel htmlFor="confirmPassword">
              Confirmar Nueva Contraseña
            </CustomFormLabel>
            <CustomTextField
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              variant="outlined"
              fullWidth
              value={formData.confirmPassword}
              onChange={handleChange}
              disabled={loading}
              placeholder="Repite la contraseña"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      edge="end"
                      size="small"
                    >
                      {showConfirmPassword ? <IconEyeOff size={20} /> : <IconEye size={20} />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
          </Box>

          <Button 
            color="primary" 
            variant="contained" 
            size="large" 
            fullWidth
            type="submit"
            disabled={loading || !formData.password || !formData.confirmPassword}
            sx={{ py: 1.5 }}
          >
            {loading ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CircularProgress size={20} color="inherit" />
                Cambiando contraseña...
              </Box>
            ) : (
              'Cambiar Contraseña'
            )}
          </Button>

          <Button 
            color="primary" 
            size="large" 
            fullWidth
            component={Link} 
            to="/auth/login"
            variant="outlined"
            disabled={loading}
          >
            Volver al Login
          </Button>
        </Stack>
      </form>
    </>
  );
};

export default AuthResetPassword;