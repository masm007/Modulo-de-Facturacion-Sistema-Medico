import React from 'react';
import { Link } from 'react-router-dom';
import { Grid, Box, Stack, Typography } from '@mui/material';
import PageContainer from 'src/components/container/PageContainer';
import img1 from 'src/assets/images/backgrounds/login-bg.svg';
import Logo from 'src/layouts/full/shared/logo/Logo';
import AuthLogin from '../authForms/AuthLogin';

const Login = () => (
  <PageContainer title="Login - Centro Médico CERAGEN" description="Iniciar sesión en el sistema de gestión de terapias">
    <Grid container spacing={0} sx={{ overflowX: 'hidden' }}>
      <Grid
        item
        xs={12}
        sm={12}
        lg={7}
        xl={8}
        sx={{
          position: 'relative',
          '&:before': {
            content: '""',
            background: 'radial-gradient(#e8f5e8, #f0f8ff, #e6f3ff)',
            backgroundSize: '400% 400%',
            animation: 'gradient 15s ease infinite',
            position: 'absolute',
            height: '100%',
            width: '100%',
            opacity: '0.3',
          },
        }}
      >
        <Box position="relative">
          <Box px={3}>
            <Logo />
          </Box>
          <Box
            alignItems="center"
            justifyContent="center"
            height={'calc(100vh - 75px)'}
            sx={{
              display: {
                xs: 'none',
                lg: 'flex',
              },
              flexDirection: 'column',
              textAlign: 'center',
              gap: 3
            }}
          >
            <img
              src={img1}
              alt="Centro Médico CERAGEN"
              style={{
                width: '100%',
                maxWidth: '400px',
              }}
            />
            <Box>
              <Typography variant="h3" fontWeight="bold" color="primary.main" gutterBottom>
                Centro Médico CERAGEN
              </Typography>
              <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
                Sistema de Gestión de Terapias
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 400 }}>
                Plataforma integral para la administración de terapias físicas y alternativas, 
                gestión de pacientes y control de sesiones médicas.
              </Typography>
            </Box>
          </Box>
        </Box>
      </Grid>
      <Grid
        item
        xs={12}
        sm={12}
        lg={5}
        xl={4}
        display="flex"
        justifyContent="center"
        alignItems="center"
      >
        <Box p={4}>
          <AuthLogin
            title="Bienvenido a CERAGEN"
            subtext={
              <Typography variant="subtitle1" color="textSecondary" mb={3}>
                Sistema de Gestión Médica
              </Typography>
            }
            subtitle={
              <Stack direction="column" spacing={1} mt={3} alignItems="center">
                <Stack direction="row" spacing={1}>
                  <Typography color="textSecondary" variant="body2" fontWeight="400">
                    ¿Problemas para acceder?
                  </Typography>
                  <Typography
                    component={Link}
                    to="https://github.com/Mickaell22"
                    fontWeight="500"
                    variant="body2"
                    sx={{
                      textDecoration: 'none',
                      color: 'primary.main',
                    }}
                  >
                    Contacte al administrador
                  </Typography>
                </Stack>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 2 }}>
                  © 2025 Centro Médico CERAGEN. Todos los derechos reservados.
                </Typography>
              </Stack>
            }
          />
        </Box>
      </Grid>
    </Grid>
  </PageContainer>
);

export default Login;