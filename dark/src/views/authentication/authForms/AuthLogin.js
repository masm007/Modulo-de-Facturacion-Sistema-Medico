import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Typography,
  FormGroup,
  FormControlLabel,
  Button,
  Stack,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useNavigate, Link } from 'react-router-dom';

import CustomCheckbox from '../../../components/forms/theme-elements/CustomCheckbox';
import CustomTextField from '../../../components/forms/theme-elements/CustomTextField';
import CustomFormLabel from '../../../components/forms/theme-elements/CustomFormLabel';

// Posiciones cíclicas para el botón (efecto visual divertido)
const btnPositions = [
  { top: '50%', left: '10%' },   // izquierda
  { top: '50%', left: '90%' },   // derecha
  { top: '10%', left: '50%' },   // arriba
  { top: '90%', left: '50%' },   // abajo
  { top: '10%', left: '10%' },   // esquina superior izquierda
  { top: '90%', left: '90%' },   // esquina inferior derecha
  { top: '50%', left: '50%' },   // centro
];

const AuthLogin = ({ title, subtitle, subtext }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    rememberMe: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [btnPosIndex, setBtnPosIndex] = useState(6); // centro
  const btnCycle = useRef(0);

  // Manejar cambios en los inputs
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Movimiento cíclico del botón (solo si los campos están vacíos)
  const handleBtnMouseEnter = () => {
    if (!formData.username || !formData.password) {
      btnCycle.current = (btnCycle.current + 1) % btnPositions.length;
      setBtnPosIndex(btnCycle.current);
    }
  };

  // Cuando los campos están completos, regresa el botón al centro
  useEffect(() => {
    if (formData.username && formData.password) {
      setBtnPosIndex(6); // centro
    }
  }, [formData]);

  // 🚀 FUNCIÓN PRINCIPAL: Login
  const handleLogin = async (e) => {
    e.preventDefault();

    if (!formData.username || !formData.password) {
      setError('Usuario y contraseña son requeridos');
      return;
    }

    setLoading(true);
    setError('');

    try {
      console.log('🔐 Iniciando login...');
      
      const response = await fetch('http://127.0.0.1:5000/security/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          login_user: formData.username.trim(),
          login_password: formData.password.trim(),
          host_name: window.location.hostname
        })
      });

      console.log('📡 Status de respuesta:', response.status);
      
      const data = await response.json();
      console.log('📋 Respuesta del backend:', data);

      if (data.result) {
        // ✅ Login exitoso
        const { Token, Datos } = data.data;

        // Guardar en localStorage
        localStorage.setItem('token', Token);
        localStorage.setItem('user', JSON.stringify(Datos));

        console.log('✅ Login exitoso, redirigiendo...');
        
        // Guardar en sessionStorage si "recordar usuario" está marcado
        if (formData.rememberMe) {
          sessionStorage.setItem('rememberUser', formData.username);
        }

        // Redirigir al dashboard
        navigate('/dashboards/modern');
      } else {
        // ❌ Login fallido
        setError(data.message || 'Usuario o contraseña incorrectos');
        console.log('❌ Login fallido:', data.message);
      }
    } catch (error) {
      console.error('🚨 Error de conexión:', error);
      setError('Error de conexión. Verifique que el servidor esté ejecutándose.');
    } finally {
      setLoading(false);
    }
  };

  // Evita submit con Enter si los campos no están llenos
  const handleFormKeyDown = (e) => {
    if (
      (e.key === 'Enter' || e.keyCode === 13) &&
      (!formData.username || !formData.password)
    ) {
      e.preventDefault();
      setError('Usuario y contraseña son requeridos');
    }
  };

  // 🎯 EFECTO: Cargar usuario recordado
  useEffect(() => {
    const rememberedUser = sessionStorage.getItem('rememberUser');
    if (rememberedUser) {
      setFormData(prev => ({ ...prev, username: rememberedUser, rememberMe: true }));
    }
  }, []);

  return (
    <>
      {title && (
        <Typography fontWeight="700" variant="h3" mb={1}>
          {title}
        </Typography>
      )}

      {subtext}

      {/* Mostrar error si existe */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* 📝 FORMULARIO DE LOGIN */}
      <form onSubmit={handleLogin} onKeyDown={handleFormKeyDown}>
        <Stack spacing={2}>
          <Box>
            <CustomFormLabel htmlFor="username">Usuario</CustomFormLabel>
            <CustomTextField
              id="username"
              name="username"
              variant="outlined"
              fullWidth
              value={formData.username}
              onChange={handleChange}
              disabled={loading}
              autoFocus
              placeholder="Ingrese su usuario"
            />
          </Box>

          <Box>
            <CustomFormLabel htmlFor="password">Contraseña</CustomFormLabel>
            <CustomTextField
              id="password"
              name="password"
              type="password"
              variant="outlined"
              fullWidth
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
              placeholder="Ingrese su contraseña"
            />
          </Box>

          {/* 📱 CHECKBOX Y ENLACE OLVIDAR CONTRASEÑA */}
          <Stack justifyContent="space-between" direction="row" alignItems="center" my={2}>
            <FormGroup>
              <FormControlLabel
                control={
                  <CustomCheckbox
                    name="rememberMe"
                    checked={formData.rememberMe}
                    onChange={handleChange}
                    disabled={loading}
                  />
                }
                label="Recordar usuario"
              />
            </FormGroup>
            <Typography
              component={Link}
              to="/auth/forgot-password"
              fontWeight="500"
              sx={{
                textDecoration: 'none',
                color: 'primary.main',
                '&:hover': {
                  textDecoration: 'underline',
                }
              }}
            >
              ¿Olvidaste tu contraseña?
            </Typography>
          </Stack>
        </Stack>

        {/* 🎯 BOTÓN DINÁMICO DE LOGIN */}
        <Box
          sx={{
            position: 'relative',
            width: '100%',
            height: 220,
            mb: 8,
            overflow: 'visible',
          }}
        >
          <Button
            color="primary"
            variant="contained"
            size="large"
            type="submit"
            disabled={loading}
            sx={{
              py: 1.5,
              minWidth: 180,
              position: 'absolute',
              top: btnPositions[btnPosIndex].top,
              left: btnPositions[btnPosIndex].left,
              transform: 'translate(-50%, -50%)',
              transition: 'top 0.25s cubic-bezier(.68,-0.55,.27,1.55), left 0.25s cubic-bezier(.68,-0.55,.27,1.55)',
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer',
              '&:hover': {
                transform: 'translate(-50%, -50%) scale(1.05)',
              }
            }}
            onMouseEnter={handleBtnMouseEnter}
            onClick={e => {
              if (!formData.username || !formData.password) {
                e.preventDefault();
                setError('Complete todos los campos para continuar');
              }
            }}
            tabIndex={formData.username && formData.password ? 0 : -1}
          >
            {loading ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CircularProgress size={20} color="inherit" />
                Iniciando sesión...
              </Box>
            ) : (
              'Iniciar Sesión'
            )}
          </Button>
        </Box>
      </form>

      {/* 🔑 CREDENCIALES DE PRUEBA */}
      <Box sx={{ 
        mt: 12, 
        p: 2, 
        bgcolor: 'grey.50', 
        borderRadius: 1, 
        border: '1px solid', 
        borderColor: 'grey.200' 
      }}>
        <Typography variant="caption" color="text.primary" display="block" fontWeight="600">
          🔑 Credenciales de prueba:
        </Typography>
        <Typography variant="caption" color="text.secondary" display="block">
          Usuario: <strong>admin</strong>
        </Typography>
        <Typography variant="caption" color="text.secondary" display="block">
          Contraseña: <strong>admin</strong>
        </Typography>
      </Box>

      {subtitle}
    </>
  );
};

export default AuthLogin;