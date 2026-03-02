import React, { useState, useEffect } from 'react';
import {
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Avatar,
  Chip,
  Paper,
  TableContainer,
  Stack,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Alert,
  Snackbar,
  TextField,
  CircularProgress,
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  DialogContentText,
  Slide,
  LinearProgress,
} from '@mui/material';

import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconEye,
  IconSearch,
  IconRefresh,
  IconUsers,
  IconAlertTriangle,
  IconCheck,
  IconExclamationMark,
} from '@tabler/icons';

// 🔧 IMPORTS CORREGIDOS - Rutas correctas según estructura real
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from '../../components/container/PageContainer';
import CustomTextField from '../../components/forms/theme-elements/CustomTextField';
import CustomOutlinedButton from '../../components/forms/theme-elements/CustomOutlinedButton';
import CustomFormLabel from '../../components/forms/theme-elements/CustomFormLabel';

// 🎨 Transition component para diálogos
const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const AllergyCatalogManagement = () => {
  // 📋 Estados del componente
  const [allergyCatalog, setAllergyCatalog] = useState([]);

  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // 📋 Estados para formularios
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState('create');
  const [selectedAllergy, setSelectedAllergy] = useState(null);

  // 🗑️ Estados para confirmación de eliminación
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    allergyCatalog: null,
    loading: false,
  });

  // 📋 Estados para mensajes
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  // 📋 Estados del formulario
  const [formData, setFormData] = useState({
    al_id: '',
    al_name: '',
    al_description: '',
  });

  // 🔄 Estados para validación
  const [errors, setErrors] = useState({});
  const [debugInfo, setDebugInfo] = useState({
    tokenExists: false,
    tokenLength: 0,
    usersLoaded: 0,
    lastLoad: null,
  });

  // 🍞 Breadcrumb
  const BCrumb = [
    { to: '/', title: 'Inicio' },
    { to: '/security', title: 'Administracion' },
    { title: 'Gestión Administrativa' },
  ];

  // 🔧 FUNCIÓN: Obtener token con validación
  const getAuthToken = () => {
    const token = localStorage.getItem('token');

    if (!token) {
      console.error('❌ No se encontró token en localStorage');
      showSnackbar('Error: No hay token de autenticación. Inicie sesión nuevamente.', 'error');
      return null;
    }

    console.log('✅ Token encontrado, longitud:', token.length);

    setDebugInfo((prev) => ({
      ...prev,
      tokenExists: true,
      tokenLength: token.length,
    }));
    return token;
  };

  // 🔧 FUNCIÓN: Headers estándar para todas las peticiones
  const getRequestHeaders = () => {
    const token = getAuthToken();
    if (!token) return null;

    return {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      tokenapp: token,
    };
  };

  // 🔧 FUNCIÓN CORREGIDA: Obtener usuario actual del localStorage
  const getCurrentUser = () => {
    try {
      // Obtener los datos del usuario guardados en el login
      const userData = localStorage.getItem('user');
      
      if (!userData) {
        console.log('❌ No se encontraron datos de usuario en localStorage');
        return null;
      }

      const data = JSON.parse(userData);
      console.log('🔍 Datos completos del usuario:', data);

      // Extraer el username según la estructura del backend
      let username = null;

      // Intentar diferentes estructuras posibles:
      if (data.user && data.user.user_login_id) {
        username = data.user.user_login_id;
      } else if (data.user_login_id) {
        username = data.user_login_id;
      } else if (data.login_id) {
        username = data.login_id;
      } else if (data.username) {
        username = data.username;
      }

      console.log('✅ Usuario actual recuperado:', username);
      return username;
    } catch (error) {
      console.error('❌ Error al obtener usuario actual:', error);
      return null;
    }
  };

  // 🔄 Cargar datos iniciales
  useEffect(() => {
    console.log('🔄 Componente allergyCatalogManagement montado');
    loadInitialData();
  }, []);

  // 🔧 FUNCIÓN: Cargar todos los datos iniciales
  const loadInitialData = async () => {
    console.log('🔄 Iniciando carga de datos iniciales...');

    const token = getAuthToken();
    if (!token) {
      showSnackbar('Error de autenticación. Redirigiendo al login...', 'error');
      setTimeout(() => {
        window.location.href = '/auth/login';
      }, 3000);
      return;
    }

    setLoading(true);
    try {
      await Promise.all([loadAllergyCatalog()]);

      setDebugInfo((prev) => ({
        ...prev,
        lastLoad: new Date().toLocaleTimeString(),
      }));
    } catch (error) {
      console.error('❌ Error en carga inicial:', error);
      showSnackbar('Error al cargar datos iniciales', 'error');
    } finally {
      setLoading(false);
    }
  };

  // 📥 FUNCIÓN: Cargar alergias
  const loadAllergyCatalog = async () => {
    console.log('🔄 Iniciando carga de alergias...');

    try {
      const headers = getRequestHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/clinic/AllergyCatalog/list', {
        method: 'GET',
        headers: headers,
      });

      console.log('📡 Respuesta alergias - Status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error en respuesta de alergias:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ Datos de alergias recibidos:', data);

      if (data.result && data.data && Array.isArray(data.data.data) && data.data.data.length > 0) {
        setAllergyCatalog(data.data.data);
        setDebugInfo((prev) => ({ ...prev, usersLoaded: data.data.data.length }));
        console.log(`✅ ${data.data.data.length} alergias cargadas`);
      } else {
        console.warn('⚠️ Respuesta de alergias sin datos válidos:', data);
        setAllergyCatalog([]);
        showSnackbar('No se encontraron alergias', 'warning');
      }
    } catch (error) {
      console.error('❌ Error completo cargando alergias:', error);
      showSnackbar(`Error al cargar alergias: ${error.message}`, 'error');
      setAllergyCatalog([]);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.al_name.trim()) {
      newErrors.al_name = 'El nombre de la alergia es requerido';
    }

    if (!formData.al_description.trim()) {
      newErrors.al_description = 'La descripcion de la alergia es requerida';
    }

    if (dialogMode === 'edit' && !formData.al_id) {
      newErrors.al_id = 'ID de la alergia es requerido para la edición';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 💾 FUNCIÓN: Guardar alergia (crear/editar)
  const saveAllergy = async () => {
    console.log('🔍 Iniciando saveAllergy con modo:', dialogMode);

    if (!validateForm()) {
      showSnackbar('Por favor, corrija los errores en el formulario', 'error');
      return;
    }

    setLoading(true);
    try {
      const headers = getRequestHeaders();
      if (!headers) return;

      const url =
        dialogMode === 'create'
          ? 'http://127.0.0.1:5000/clinic/AllergyCatalog/add'
          : 'http://127.0.0.1:5000/clinic/AllergyCatalog/update';

      const method = dialogMode === 'create' ? 'POST' : 'PATCH';

      // 🔧 FORMATO CORREGIDO según swagger
      let requestData;

      if (dialogMode === 'create') {
        requestData = {
          al_name: formData.al_name.trim(),
          al_description: formData.al_description.trim(),
          user_process: getCurrentUser() || 'admin',
        };
      } else {
        requestData = {
          al_id: parseInt(formData.al_id),
          al_name: formData.al_name.trim(),
          al_description: formData.al_description.trim(),
          user_process: getCurrentUser() || 'admin',
        };
      }

      console.log('🔍 Datos a enviar:', requestData);
      console.log('🔍 URL:', url);
      console.log('🔍 Método:', method);

      const response = await fetch(url, {
        method: method,
        headers: headers,
        body: JSON.stringify(requestData),
      });

      console.log('📡 Response status:', response.status);

      const data = await response.json();
      console.log('📡 Response data:', data);

      if (response.ok && data.result) {
        showSnackbar(
          dialogMode === 'create'
            ? '✅ Alergia creada correctamente'
            : '✅ Alergia actualizada correctamente',
          'success',
        );
        setOpenDialog(false);
        await loadAllergyCatalog(); // Recargar lista
        resetForm();
      } else {
        const errorMessage = data.message || 'Error desconocido del servidor';
        console.error('❌ Error del servidor:', errorMessage);
        showSnackbar(`❌ Error al guardar la alergia: ${errorMessage}`, 'error');
      }
    } catch (error) {
      console.error('❌ Error completo en saveAllergy:', error);
      showSnackbar(`❌ Error de conexión: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  // 🗑️ FUNCIÓN: Abrir confirmación de eliminación
  const openDeleteConfirmation = (allergy) => {
    setDeleteDialog({
      open: true,
      allergyCatalog: allergy,
      loading: false,
    });
  };

  // 🗑️ FUNCIÓN: Eliminar alergia
  const confirmDeleteAllergy = async () => {
    if (!deleteDialog.allergyCatalog) return;

    const id = deleteDialog.allergyCatalog.al_id;

    const user = getCurrentUser();
    if (!user) {
      showSnackbar('⚠️ Usuario no autenticado. Por favor, inicie sesión nuevamente.', 'error');
      return;
    }

    console.log('🗑️ Iniciando eliminación de la alergia:', id, 'por usuario:', user);

    setDeleteDialog((prev) => ({ ...prev, loading: true }));

    try {
      const headers = getRequestHeaders();
      if (!headers) {
        showSnackbar('❌ No se pudieron obtener los headers de autenticación.', 'error');
        setDeleteDialog((prev) => ({ ...prev, loading: false }));
        return;
      }

      const response = await fetch(
        `http://127.0.0.1:5000/clinic/AllergyCatalog/delete/${id}/${user}`,
        {
          method: 'DELETE',
          headers: headers,
        },
      );

      console.log('📡 Delete response status:', response.status);

      const data = await response.json();
      console.log('📡 Delete response data:', data);

      if (response.ok && data.result) {
        showSnackbar('✅ Alergia eliminada correctamente', 'success');
        setDeleteDialog({ open: false, allergyCatalog: null, loading: false });
        await loadAllergyCatalog(); // Recargar lista después de eliminar
      } else {
        const errorMessage = data.message || 'Error desconocido del servidor';
        console.error('❌ Error al eliminar la alergia:', errorMessage);
        showSnackbar(`❌ Error al eliminar la alergia: ${errorMessage}`, 'error');
        setDeleteDialog((prev) => ({ ...prev, loading: false }));
      }
    } catch (error) {
      console.error('❌ Error completo en deleteAllergy:', error);
      showSnackbar(`❌ Error de conexión al eliminar: ${error.message}`, 'error');
      setDeleteDialog((prev) => ({ ...prev, loading: false }));
    }
  };

  // 🗑️ Cancelar eliminación
  const cancelDelete = () => {
    setDeleteDialog({ open: false, allergyCatalog: null, loading: false });
  };

  // 🔄 Funciones de manejo de diálogos
  const openCreateDialog = () => {
    setDialogMode('create');
    resetForm();
    setErrors({});
    setOpenDialog(true);
  };

  const openViewDialog = (allergy) => {
    setDialogMode('view');
    setSelectedAllergy(allergy);
    setFormData({
      al_id: allergy.al_id || '',
      al_name: allergy.al_name || '',
      al_description: allergy.al_description || '',
    });
    setErrors({});
    setOpenDialog(true);
  };

  const openEditDialog = (allergy) => {
    setDialogMode('edit');
    setSelectedAllergy(allergy);
    setFormData({
      al_id: allergy.al_id || '',
      al_name: allergy.al_name || '',
      al_description: allergy.al_description || '',
    });
    setErrors({});
    setOpenDialog(true);
  };

  // 🔄 Limpiar formulario
  const resetForm = () => {
    setFormData({
      al_id: '', // solo se usará en modo edición
      al_name: '',
      al_description: '',
    });
    setSelectedAllergy(null);
    setErrors({});
  };

  // 📨 Función para mostrar mensajes
  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  // 🔍 Filtrar alergias según término de búsqueda
  const filteredAllergyCatalog = allergyCatalog.filter((allergy) =>
    allergy.al_name?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  // 🎨 Función para obtener color del chip según estado
  const getStatusChip = (isActive = true) => {
    return (
      <Chip
        sx={{
          bgcolor: isActive
            ? (theme) => theme.palette.success.light
            : (theme) => theme.palette.error.light,
          color: isActive
            ? (theme) => theme.palette.success.main
            : (theme) => theme.palette.error.main,
          borderRadius: '8px',
        }}
        size="small"
        label={isActive ? 'Activo' : 'Inactivo'}
      />
    );
  };

  // 🔍 Función para verificar si el formulario es válido
  const isFormValid = () => {
    return (
      formData.al_name.trim() &&
      formData.al_description.trim() &&
      (dialogMode !== 'edit' || formData.al_id) // al_id requerido solo en edición
    );
  };

  return (
    <PageContainer
      title="Gestión de catálogo de alergias"
      description="Administración del catálogo de alergias del sistema CERAGEN"
    >
      {/* 🍞 Breadcrumb */}
      <Breadcrumb title="Gestión del catálogo de alergias" items={BCrumb} />

      {/* 🎯 Card Principal */}
      <Paper sx={{ p: 3 }}>
        {/* 🚨 Panel de Debug - Solo en desarrollo */}
        {process.env.NODE_ENV === 'development' && (
          <Alert severity="info" sx={{ mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>
              🔍 Información de Debug
            </Typography>
            <Typography variant="body2">
              • Token existe: {debugInfo.tokenExists ? '✅ Sí' : '❌ No'}
              <br />• Longitud token: {debugInfo.tokenLength} caracteres
              <br />• Alergias cargadas: {debugInfo.usersLoaded}
              <br />• Última carga: {debugInfo.lastLoad || 'Nunca'}
              <br />• Usuario actual: {getCurrentUser() || 'No detectado'}
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Button size="small" onClick={loadInitialData} startIcon={<IconRefresh />}>
                Recargar
              </Button>
            </Box>
          </Alert>
        )}

        {/* 🎯 Header con acciones */}
        <Box sx={{ mb: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
            <Box>
              <Typography
                variant="h4"
                sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}
              >
                <IconUsers size={28} />
                Gestión del catálogo de alergias
              </Typography>
              <Typography variant="subtitle1" color="textSecondary">
                Administra el catálogo de alergias del sistema de Centro Médico CERAGEN
              </Typography>
            </Box>

            <Stack direction="row" spacing={2}>
              <Tooltip title="Actualizar datos">
                <IconButton onClick={loadInitialData} disabled={loading} color="primary">
                  <IconRefresh />
                </IconButton>
              </Tooltip>

              <Button
                variant="contained"
                startIcon={<IconPlus />}
                onClick={openCreateDialog}
                disabled={loading}
              >
                Nueva alergia
              </Button>
            </Stack>
          </Stack>
        </Box>

        {/* 📊 Indicador de carga global */}
        {loading && (
          <Box sx={{ mb: 2 }}>
            <LinearProgress />
            <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
              Cargando datos del sistema...
            </Typography>
          </Box>
        )}

        {/* 🔍 Barra de búsqueda */}
        <Box sx={{ mb: 3 }}>
          <TextField
            fullWidth
            placeholder="Buscar por nombre de la alergia..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: <IconSearch size={20} style={{ marginRight: 8 }} />,
            }}
            variant="outlined"
          />
        </Box>

        {/* 📊 Tabla de alergias */}
        <Paper variant="outlined">
          <TableContainer>
            <Table aria-label="tabla de alergias" sx={{ whiteSpace: 'nowrap' }}>
              <TableHead>
                <TableRow>
                  <TableCell>
                    <Typography variant="h6">ID</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="h6">Nombre</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="h6">Descripción</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="h6">Estado</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="h6">Acciones</Typography>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <CircularProgress />
                      <Typography variant="body2" sx={{ mt: 2 }}>
                        Cargando alergias...
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : filteredAllergyCatalog.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="textSecondary">
                        {searchTerm
                          ? 'No se encontraron alergias que coincidan con la búsqueda'
                          : 'No hay alergias registradas'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAllergyCatalog.map((allergy) => (
                    <TableRow key={allergy.al_id}>
                      <TableCell>
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Avatar
                            sx={{
                              bgcolor: (theme) => theme.palette.primary.main,
                              width: 35,
                              height: 35,
                            }}
                          >
                            {allergy.al_id}
                          </Avatar>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2">{allergy.al_name || 'Sin nombre'}</Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2">
                          {allergy.al_description || 'Sin descripcion'}
                        </Typography>
                      </TableCell>

                      {/* Estado */}
                      <TableCell>{getStatusChip(Boolean(allergy.al_state))}</TableCell>

                      <TableCell align="center">
                        <Stack direction="row" spacing={1} justifyContent="center">
                          <Tooltip title="Editar">
                            <IconButton
                              size="small"
                              onClick={() => openEditDialog(allergy)}
                              color="info"
                            >
                              <IconEdit />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Ver detalles">
                            <IconButton
                              size="small"
                              onClick={() => openViewDialog(allergy)}
                              color="info"
                            >
                              <IconEye />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Eliminar alergia">
                            <IconButton
                              size="small"
                              onClick={() => openDeleteConfirmation(allergy)}
                              color="error"
                              disabled={loading}
                            >
                              <IconTrash />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* 📊 Estadísticas rápidas */}
        <Box sx={{ mt: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={4}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="h4" color="primary.main">
                  {allergyCatalog.filter((u) => u.al_state !== false).length}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Alergias activas
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Box>
      </Paper>

      {/* 📝 Diálogo para crear/editar/ver alergia */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
        TransitionComponent={Transition}
      >
        <DialogTitle>
          <Stack direction="row" alignItems="center" spacing={1}>
            {dialogMode === 'create' ? (
              <IconPlus />
            ) : dialogMode === 'edit' ? (
              <IconEdit />
            ) : (
              <IconEye />
            )}
            <Typography variant="h6">
              {dialogMode === 'create'
                ? 'Crear alergia'
                : dialogMode === 'edit'
                ? 'Editar alergia'
                : 'Ver alergia'}
            </Typography>
          </Stack>

          {dialogMode === 'edit' && selectedAllergy && (
            <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
              Editando la alergia: {selectedAllergy.al_name} (ID:{' '}
              {selectedAllergy.al_id})
            </Typography>
          )}
        </DialogTitle>

        <DialogContent>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            {/* ✅ CAMPO: ID (solo en view) */}
            {dialogMode === 'view' && (
              <Grid item xs={12}>
                <CustomFormLabel htmlFor="al_id">ID</CustomFormLabel>
                <CustomTextField
                  disabled
                  id="al_id"
                  fullWidth
                  value={formData.al_id}
                  variant="outlined"
                  error={!!errors.al_id}
                  helperText={errors.al_id || 'Este Id único para esta alergia'}
                />
              </Grid>
            )}

            {/* ✅ CAMPO: Nombre*/}
            <Grid item xs={12}>
              <CustomFormLabel htmlFor="al_name">Nombre *</CustomFormLabel>
              <CustomTextField
                id="al_name"
                disabled={dialogMode === 'view'}
                fullWidth
                value={formData.al_name}
                onChange={(e) => {
                  setFormData({ ...formData, al_name: e.target.value });
                  // Limpiar error si existía
                  if (errors.al_name) {
                    setErrors({ ...errors, al_name: '' });
                  }
                }}
                placeholder="Llene este campo con el nombre de la alergia"
                variant="outlined"
                error={!!errors.al_name}
                helperText={errors.al_name || 'Se usa para el nombre de la alergia'}
              />
            </Grid>

            {/* ✅ CAMPO: Descripción*/}
            <Grid item xs={12}>
              <CustomFormLabel htmlFor="al_description">Descripción *</CustomFormLabel>
              <CustomTextField
                id="al_description"
                disabled={dialogMode === 'view'}
                fullWidth
                value={formData.al_description}
                onChange={(e) => {
                  setFormData({ ...formData, al_description: e.target.value });
                  // Limpiar error si existía
                  if (errors.al_description) {
                    setErrors({ ...errors, al_description: '' });
                  }
                }}
                placeholder="Llene este campo con la descripción de la alergia"
                variant="outlined"
                error={!!errors.al_description}
                helperText={
                  errors.al_description || 'Se usa para la descripción de la alergia'
                }
              />
            </Grid>
          </Grid>

          {/* 📊 Información adicional en modo edición */}
          {dialogMode === 'edit' && selectedAllergy && (
            <Alert severity="info" sx={{ mt: 3 }}>
              <Typography variant="body2">
                <strong>Información de la alergia:</strong>
                <br />• ID: {selectedAllergy.al_id}
                <br />• Nombre: {selectedAllergy.al_name || 'No disponible'}
                <br />• Descripción: {selectedAllergy.al_description || 'No disponible'}
                <br />• Estado: {selectedAllergy.al_state !== false ? 'Activo' : 'Inactivo'}
              </Typography>
            </Alert>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 3 }}>
          <CustomOutlinedButton onClick={() => setOpenDialog(false)}>
            {dialogMode === 'view' ? 'Cerrar' : 'Cancelar'}
          </CustomOutlinedButton>
          {dialogMode !== 'view' && (
            <Button
              variant="contained"
              onClick={saveAllergy}
              disabled={loading || !isFormValid()}
              startIcon={
                loading ? (
                  <CircularProgress size={16} />
                ) : dialogMode === 'create' ? (
                  <IconPlus />
                ) : (
                  <IconCheck />
                )
              }
            >
              {loading
                ? 'Guardando...'
                : dialogMode === 'create'
                ? 'Crear alergia'
                : 'Guardar Cambios'}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* 🗑️ Diálogo de confirmación de eliminación */}
      <Dialog
        open={deleteDialog.open}
        onClose={cancelDelete}
        maxWidth="sm"
        fullWidth
        TransitionComponent={Transition}
      >
        <DialogTitle>
          <Stack direction="row" alignItems="center" spacing={1}>
            <IconExclamationMark color="error" />
            <Typography variant="h6" color="error">
              Confirmar Eliminación
            </Typography>
          </Stack>
        </DialogTitle>

        <DialogContent>
          <DialogContentText>
            {deleteDialog.allergyCatalog && (
              <>
                ¿Está seguro de que desea eliminar esta alergia{' '}
                <strong>{deleteDialog.allergyCatalog.al_name}</strong>?
                <br />
                <br />
                <Alert severity="warning" sx={{ mt: 2 }}>
                  <Typography variant="body2">
                    <strong>⚠️ Advertencia:</strong>
                    <br />
                    Esta acción marcará la alergia como inactiva. La alergia
                    podrá ser vista únicamente desde la base de datos.
                  </Typography>
                </Alert>
              </>
            )}
          </DialogContentText>
        </DialogContent>

        <DialogActions sx={{ p: 3 }}>
          <CustomOutlinedButton onClick={cancelDelete} disabled={deleteDialog.loading}>
            Cancelar
          </CustomOutlinedButton>
          <Button
            variant="contained"
            color="error"
            onClick={confirmDeleteAllergy}
            disabled={deleteDialog.loading}
            startIcon={deleteDialog.loading ? <CircularProgress size={16} /> : <IconTrash />}
          >
            {deleteDialog.loading ? 'Eliminando...' : 'Eliminar alergia'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* 📨 Snackbar para mensajes */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
          sx={{
            '& .MuiAlert-message': {
              fontSize: '0.875rem',
              fontWeight: 500,
            },
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </PageContainer>
  );
};

export default AllergyCatalogManagement;