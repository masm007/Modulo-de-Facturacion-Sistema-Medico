import React, { useState, useEffect } from 'react';
import {
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Avatar,
  Button,
  Chip,
  Paper,
  Stack,
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  IconButton,
  CircularProgress,
  RadioGroup,
  FormControlLabel,
  Radio,
  Collapse
} from '@mui/material';

import {
  IconUser,
  IconShield,
  IconSwitchHorizontal,
  IconCheck,
  IconX,
  IconRefresh,
  IconFolder,
  IconChevronDown,
  IconChevronUp,
  IconMenu2,
  IconMail,
  IconKey,
  IconCrown,
  IconSettings
} from '@tabler/icons';

// Componentes del proyecto
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from '../../components/container/PageContainer';
import CustomOutlinedButton from '../../components/forms/theme-elements/CustomOutlinedButton';

const UserProfileMultiRole = () => {
  // 🎯 Estados principales del usuario
  const [userInfo, setUserInfo] = useState({
    per_names: '',
    per_surnames: '',
    user_mail: '',
    user_login_id: '',
    user_id: null
  });
  
  // 🎯 Estados multi-rol
  const [roles, setRoles] = useState([]);
  const [activeRole, setActiveRole] = useState(null);
  const [roleMenus, setRoleMenus] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  
  // 🎯 Estados de control
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  
  // 🎯 Estados de UI
  const [expandedMenus, setExpandedMenus] = useState(false);

  // 🍞 Breadcrumb
  const BCrumb = [
    { to: '/', title: 'Inicio' },
    { title: 'Mi Perfil' },
  ];

  // 🔧 FUNCIÓN: Mostrar snackbar
  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  // 🔧 FUNCIÓN: Obtener token con validación
  const getAuthToken = () => {
    const token = localStorage.getItem('token');
    if (!token) {
      showSnackbar('❌ No hay token de autenticación', 'error');
      return null;
    }
    return token;
  };

  // 🔧 FUNCIÓN: Headers estándar para peticiones
  const getRequestHeaders = () => {
    const token = getAuthToken();
    if (!token) return null;

    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'tokenapp': token,
    };
  };

  // 🔧 FUNCIÓN: Extraer datos de respuestas anidadas
  const extractData = (response) => {
    let data = response;
    
    while (data && data.data && !Array.isArray(data.data) && typeof data.data === 'object') {
      data = data.data;
    }
    
    if (data && Array.isArray(data.data)) {
      return data.data;
    }
    
    if (Array.isArray(data)) {
      return data;
    }
    
    if (data && typeof data === 'object') {
      return data;
    }
    
    return null;
  };

  // 🔄 Cargar información del usuario Y roles (unificado)
  const fetchUserInfo = async () => {
    try {
      const headers = getRequestHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/user/actulization/data', {
        method: 'GET',
        headers: headers
      });

      const data = await response.json();

      if (response.ok && data.result) {
        const userData = extractData(data);
        
        if (userData && userData.user) {
          setUserInfo(userData.user);
        }
        
        if (userData && userData.rols) {
          const rolesList = userData.rols || [];
          setRoles(rolesList);
          
          // Establecer rol activo
          const savedRoleId = localStorage.getItem('activeRoleId');
          const savedRole = rolesList.find(r => r.rol_id.toString() === savedRoleId);
          
          if (savedRole) {
            setActiveRole(savedRole);
          } else if (rolesList.length > 0) {
            setActiveRole(rolesList[0]);
            localStorage.setItem('activeRoleId', rolesList[0].rol_id.toString());
          }
        }
      } else {
        const errorMsg = data.message || 'Error al cargar información del usuario';
        showSnackbar(`❌ ${errorMsg}`, 'error');
      }
    } catch (error) {
      console.error('Error cargando usuario:', error);
      showSnackbar(`❌ Error de conexión: ${error.message}`, 'error');
    }
  };

  // 🔄 Cargar menús de un rol específico
  const fetchRoleMenus = async (rolId) => {
    try {
      const headers = getRequestHeaders();
      if (!headers) return;

      const response = await fetch(`http://127.0.0.1:5000/security/menu/by-role/${rolId}`, {
        method: 'GET',
        headers: headers
      });

      const data = await response.json();

      if (response.ok && data.result) {
        const menusData = data.data || {};
        const modulesList = menusData.modules || [];
        setRoleMenus(modulesList);
      }
    } catch (error) {
      console.error('Error cargando menús:', error);
    }
  };

  // 🔄 Cambiar rol activo
  const handleRoleChange = async () => {
    if (!selectedRole) return;

    setLoading(true);
    try {
      setActiveRole(selectedRole);
      localStorage.setItem('activeRoleId', selectedRole.rol_id.toString());
      
      const modulesList = selectedRole.modules || [];
      localStorage.setItem('userMenus', JSON.stringify(modulesList));
      
      window.dispatchEvent(new CustomEvent('roleChanged', { 
        detail: { 
          role: selectedRole,
          menus: modulesList 
        } 
      }));
      
      setDialogOpen(false);
      showSnackbar(`✅ Rol cambiado a: ${selectedRole.rol_name}`, 'success');
      
      setTimeout(() => {
        window.location.reload();
      }, 1000);
      
    } catch (error) {
      console.error('Error cambiando rol:', error);
      showSnackbar(`❌ Error de conexión: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  // 🎨 Obtener iniciales del usuario
  const getInitials = (name, surname) => {
    const n = name || '';
    const s = surname || '';
    return `${n.charAt(0)}${s.charAt(0)}`.toUpperCase();
  };

  // 🎨 Obtener color del rol
  const getRoleColor = (role) => {
    if (role?.is_admin_rol) return 'error';
    return 'primary';
  };

  // 🔄 Efectos
  useEffect(() => {
    fetchUserInfo();
  }, []);

  // Actualizar menús cuando cambie el rol activo
  useEffect(() => {
    if (activeRole) {
      if (activeRole.modules) {
        setRoleMenus(activeRole.modules);
      } else {
        fetchRoleMenus(activeRole.rol_id);
      }
    }
  }, [activeRole]);

  return (
    <PageContainer title="Mi Perfil" description="Gestión de perfil y roles de usuario">
      <Breadcrumb title="Mi Perfil" items={BCrumb} />
      
      <Grid container spacing={3}>
        {/* Tarjeta de Información del Usuario */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
                <Avatar
                  sx={{ 
                    width: 80, 
                    height: 80, 
                    bgcolor: 'primary.main',
                    fontSize: '1.5rem',
                    fontWeight: 600
                  }}
                >
                  {getInitials(userInfo.per_names, userInfo.per_surnames)}
                </Avatar>
                
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="h5" sx={{ fontWeight: 600, mb: 0.5 }}>
                    {userInfo.per_names || 'Nombre'} {userInfo.per_surnames || 'Apellido'}
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                    <IconMail size={16} />
                    <Typography variant="body2" color="text.secondary">
                      {userInfo.user_mail || 'correo@ejemplo.com'}
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <IconUser size={16} />
                    <Typography variant="body2" color="text.secondary">
                      Usuario: {userInfo.user_login_id || 'usuario'}
                    </Typography>
                  </Stack>
                </Box>
              </Stack>

              <Divider sx={{ my: 2 }} />

              <Stack direction="row" spacing={2}>
                <Button 
                  variant="outlined" 
                  startIcon={<IconSettings />}
                  size="small"
                >
                  Editar Perfil
                </Button>
                <Button 
                  variant="outlined" 
                  startIcon={<IconKey />}
                  size="small"
                >
                  Cambiar Contraseña
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Tarjeta de Gestión de Roles */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
                <IconShield size={24} color="primary" />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Gestión de Roles
                </Typography>
                {loading && <CircularProgress size={20} />}
              </Stack>

              {roles.length > 0 && (
                <Stack spacing={2}>
                  <Alert severity="info" sx={{ mb: 2 }}>
                    <Typography variant="body2">
                      Tienes {roles.length} {roles.length === 1 ? 'rol asignado' : 'roles asignados'}. 
                      {roles.length > 1 && ' Puedes cambiar temporalmente entre ellos.'}
                    </Typography>
                  </Alert>

                  <Box>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                      Rol Activo:
                    </Typography>
                    <Chip
                      icon={<IconCheck />}
                      label={activeRole?.rol_name || 'Sin rol'}
                      color={getRoleColor(activeRole)}
                      sx={{ mb: 2 }}
                    />
                  </Box>

                  <Box>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                      Roles Disponibles:
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                      {roles.map((role) => (
                        <Chip
                          key={role.rol_id}
                          label={role.rol_name}
                          variant={role.rol_id === activeRole?.rol_id ? 'filled' : 'outlined'}
                          color={getRoleColor(role)}
                          size="small"
                          icon={role.is_admin_rol ? <IconCrown size={16} /> : undefined}
                        />
                      ))}
                    </Stack>
                  </Box>

                  {roles.length > 0 && (
                    <Box sx={{ pt: 1 }}>
                      <CustomOutlinedButton
                        startIcon={<IconSwitchHorizontal />}
                        onClick={() => {
                          setSelectedRole(activeRole);
                          setDialogOpen(true);
                        }}
                        disabled={loading}
                        fullWidth
                      >
                        {roles.length > 1 ? 'Cambiar Rol Temporalmente' : 'Ver Configuración de Rol'}
                      </CustomOutlinedButton>
                    </Box>
                  )}
                </Stack>
              )}

              {roles.length === 0 && !loading && (
                <Alert severity="warning">
                  <Typography variant="body2">
                    No tienes roles asignados. Contacta al administrador.
                  </Typography>
                  <Button
                    startIcon={<IconRefresh />}
                    onClick={fetchUserInfo}
                    size="small"
                    sx={{ mt: 1 }}
                  >
                    Reintentar
                  </Button>
                </Alert>
              )}

              {error && (
                <Alert severity="error">
                  <Typography variant="body2">{error}</Typography>
                  <Button
                    startIcon={<IconRefresh />}
                    onClick={() => {
                      setError('');
                      fetchUserInfo();
                    }}
                    size="small"
                    sx={{ mt: 1 }}
                  >
                    Reintentar
                  </Button>
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Vista previa de menús del rol activo */}
        {roleMenus.length > 0 && (
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
                  <IconMenu2 size={20} />
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Menús del Rol Activo: {activeRole?.rol_name}
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={() => setExpandedMenus(!expandedMenus)}
                  >
                    {expandedMenus ? <IconChevronUp /> : <IconChevronDown />}
                  </IconButton>
                </Stack>

                <Collapse in={expandedMenus}>
                  <Grid container spacing={2}>
                    {roleMenus.map((module) => (
                      <Grid item xs={12} sm={6} md={4} key={module.mod_id}>
                        <Paper variant="outlined" sx={{ p: 2 }}>
                          <Stack direction="row" spacing={2} alignItems="center">
                            <Avatar sx={{ bgcolor: 'primary.light', width: 40, height: 40 }}>
                              <IconFolder size={20} />
                            </Avatar>
                            <Box>
                              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                {module.mod_name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {module.menu?.length || 0} menús disponibles
                              </Typography>
                            </Box>
                          </Stack>
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                </Collapse>

                {!expandedMenus && (
                  <Typography variant="body2" color="text.secondary">
                    {roleMenus.length} módulos disponibles. Haz clic para expandir.
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>

      {/* Modal para cambiar rol */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Stack direction="row" spacing={2} alignItems="center">
            <IconSwitchHorizontal />
            <Typography variant="h6">Cambiar Rol Temporalmente</Typography>
          </Stack>
        </DialogTitle>
        
        <DialogContent>
          <Alert severity="info" sx={{ mb: 3 }}>
            <Typography variant="body2">
              Este cambio es temporal. El menú se actualizará según los permisos del rol seleccionado.
              La página se recargará automáticamente.
            </Typography>
          </Alert>
          
          <RadioGroup
            value={selectedRole?.rol_id || ''}
            onChange={(e) => {
              const roleId = parseInt(e.target.value);
              const role = roles.find(r => r.rol_id === roleId);
              setSelectedRole(role);
            }}
          >
            {roles.map((role) => (
              <Paper 
                key={role.rol_id} 
                variant="outlined" 
                sx={{ p: 2, mb: 1 }}
              >
                <FormControlLabel
                  value={role.rol_id}
                  control={<Radio />}
                  label={
                    <Box>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                          {role.rol_name}
                        </Typography>
                        {role.is_admin_rol && (
                          <Chip 
                            label="Admin" 
                            size="small" 
                            color="error"
                            icon={<IconCrown size={12} />}
                          />
                        )}
                      </Stack>
                      {role.rol_description && (
                        <Typography variant="body2" color="text.secondary">
                          {role.rol_description}
                        </Typography>
                      )}
                    </Box>
                  }
                />
              </Paper>
            ))}
          </RadioGroup>
        </DialogContent>
        
        <DialogActions>
          <Button 
            onClick={() => setDialogOpen(false)}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleRoleChange}
            disabled={!selectedRole || selectedRole.rol_id === activeRole?.rol_id || loading}
            variant="contained"
            startIcon={loading ? <CircularProgress size={16} /> : <IconCheck />}
          >
            {loading ? 'Cambiando...' : 'Confirmar Cambio'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar para notificaciones */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={() => setSnackbar({ ...snackbar, open: false })} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </PageContainer>
  );
};

export default UserProfileMultiRole;