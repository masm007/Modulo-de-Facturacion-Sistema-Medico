import React, { useState } from 'react';
import { 
  Button, 
  Stack, 
  Alert, 
  CircularProgress, 
  Typography,
  Box
} from '@mui/material';
import { Link } from 'react-router-dom';

import CustomTextField from '../../../components/forms/theme-elements/CustomTextField';
import CustomFormLabel from '../../../components/forms/theme-elements/CustomFormLabel';

const AuthForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('info'); // 'success', 'error', 'info'
  const [emailSent, setEmailSent] = useState(false);

  // Validar email
  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // 📧 FUNCIÓN: Enviar solicitud de recuperación
  const handleForgotPassword = async (e) => {
    e.preventDefault();

    // Validaciones
    if (!email.trim()) {
      setMessage('Por favor ingrese su correo electrónico');
      setMessageType('error');
      return;
    }

    if (!isValidEmail(email)) {
      setMessage('Por favor ingrese un correo electrónico válido');
      setMessageType('error');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      console.log('📧 Enviando solicitud de recuperación para:', email);

      const response = await fetch('http://127.0.0.1:5000/security/recover-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          user_mail: email.trim()
        })
      });

      console.log('📡 Status de respuesta:', response.status);
      
      const data = await response.json();
      console.log('📋 Respuesta del backend:', data);

      if (data.result) {
        // ✅ Email enviado exitosamente
        setEmailSent(true);
        setMessage(data.message || 'Se ha enviado un enlace de recuperación a su correo electrónico');
        setMessageType('success');
        console.log('✅ Email de recuperación enviado');
      } else {
        // ❌ Error al enviar email
        setMessage(data.message || 'No se pudo enviar el correo de recuperación');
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

  return (
    <>
      {!emailSent ? (
        // 📝 FORMULARIO DE SOLICITUD
        <>
          <Typography variant="h5" fontWeight="700" mb={2}>
            ¿Olvidaste tu contraseña?
          </Typography>
          
          <Typography color="textSecondary" variant="body2" mb={3}>
            Ingresa tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña.
          </Typography>

          {/* Mostrar mensaje si existe */}
          {message && (
            <Alert severity={messageType} sx={{ mb: 2 }}>
              {message}
            </Alert>
          )}

          <form onSubmit={handleForgotPassword}>
            <Stack spacing={3}>
              <Box>
                <CustomFormLabel htmlFor="reset-email">
                  Correo Electrónico
                </CustomFormLabel>
                <CustomTextField
                  id="reset-email"
                  type="email"
                  variant="outlined"
                  fullWidth
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  placeholder="ejemplo@correo.com"
                  autoFocus
                />
              </Box>

              <Button 
                color="primary" 
                variant="contained" 
                size="large" 
                fullWidth
                type="submit"
                disabled={loading || !email.trim()}
                sx={{ py: 1.5 }}
              >
                {loading ? (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CircularProgress size={20} color="inherit" />
                    Enviando...
                  </Box>
                ) : (
                  'Enviar Enlace de Recuperación'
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
      ) : (
        // ✅ CONFIRMACIÓN DE ENVÍO
        <>
          <Box textAlign="center">
            <Typography variant="h5" fontWeight="700" mb={2} color="success.main">
              📧 ¡Email Enviado!
            </Typography>
            
            <Alert severity="success" sx={{ mb: 3 }}>
              {message}
            </Alert>
            
            <Typography color="textSecondary" variant="body2" mb={3}>
              Revisa tu bandeja de entrada y sigue las instrucciones en el correo para restablecer tu contraseña.
            </Typography>

            <Box mb={2}>
              <Typography variant="caption" color="textSecondary">
                ¿No ves el correo? Revisa tu carpeta de spam o correo no deseado.
              </Typography>
            </Box>

            <Stack spacing={2}>
              <Button 
                color="primary" 
                variant="outlined"
                size="large" 
                fullWidth
                onClick={() => {
                  setEmailSent(false);
                  setEmail('');
                  setMessage('');
                }}
              >
                Enviar a otro correo
              </Button>

              <Button 
                color="primary" 
                size="large" 
                fullWidth
                component={Link} 
                to="/auth/login"
                variant="contained"
              >
                Volver al Login
              </Button>
            </Stack>
          </Box>
        </>
      )}
    </>
  );
};

export default AuthForgotPassword;