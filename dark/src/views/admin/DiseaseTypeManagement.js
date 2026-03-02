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

const DiseaseTypeManagement = () => {
  // 📋 Estados del componente
  const [diseaseType, setDiseaseType] = useState([]);

  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // 📋 Estados para formularios
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState('create');
  const [selectedDiseaseType, setSelectedDiseaseType] = useState(null);

  // 🗑️ Estados para confirmación de eliminación
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    diseaseType: null,
    loading: false,
  });

  // 📋 Estados para mensajes
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  // 📋 Estados del formulario
  const [formData, setFormData] = useState({
    dst_id: '', // solo se usará en modo edición
    dst_name: '',
    dst_description: '',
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
    console.log('🔄 Componente DiseaseTypeManagement montado');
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
      await Promise.all([loadDiseaseType()]);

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

  // 📥 FUNCIÓN: Cargar tipos de enfermedades
  const loadDiseaseType = async () => {
    console.log('🔄 Iniciando carga de tipos de enfermedades...');

    try {
      const headers = getRequestHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/clinic/DiseaseType/list', {
        method: 'GET',
        headers: headers,
      });

      console.log('📡 Respuesta tipos de enfermedades - Status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error en respuesta de tipos de enfermedades:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ Datos de tipos de enfermedades recibidos:', data);

      if (data.result && data.data && Array.isArray(data.data.data) && data.data.data.length > 0) {
        setDiseaseType(data.data.data);
        setDebugInfo((prev) => ({ ...prev, usersLoaded: data.data.data.length }));
        console.log(`✅ ${data.data.data.length} tipos de enfermedades cargados`);
      } else {
        console.warn('⚠️ Respuesta de tipos de enfermedades sin datos válidos:', data);
        setDiseaseType([]);
        showSnackbar('No se encontró tipos de enfermedades', 'warning');
      }
    } catch (error) {
      console.error('❌ Error completo cargando al tipos de enfermedades:', error);
      showSnackbar(`Error al cargar al tipos de enfermedades: ${error.message}`, 'error');
      setDiseaseType([]);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.dst_name.trim()) {
      newErrors.dst_name = 'El nombre del tipo de enfermedad es requerido';
    }

    if (!formData.dst_description.trim()) {
      newErrors.dst_description = 'La descripcion del tipo de enfermedad es requerida';
    }

    if (dialogMode === 'edit' && !formData.dst_id) {
      newErrors.med_id = 'ID del tipo de enfermedad es requerido para la edición';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 💾 FUNCIÓN: Guardar Tipo de enfermedad (crear/editar)
  const saveDiseaseType = async () => {
    console.log('🔍 Iniciando saveDiseaseType con modo:', dialogMode);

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
          ? 'http://127.0.0.1:5000/clinic/DiseaseType/add'
          : 'http://127.0.0.1:5000/clinic/DiseaseType/update';

      const method = dialogMode === 'create' ? 'POST' : 'PATCH';

      // 🔧 FORMATO CORREGIDO según swagger
      let requestData;

      if (dialogMode === 'create') {
        requestData = {
          dst_name: formData.dst_name.trim(),
          dst_description: formData.dst_description.trim(),
          user_process: getCurrentUser() || 'admin',
        };
      } else {
        requestData = {
          dst_id: parseInt(formData.dst_id),
          dst_name: formData.dst_name.trim(),
          dst_description: formData.dst_description.trim(),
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
            ? '✅ Tipo de enfermedad creado correctamente'
            : '✅ Tipo de enfermedad actualizado correctamente',
          'success',
        );
        setOpenDialog(false);
        await loadDiseaseType(); // Recargar lista
        resetForm();
      } else {
        const errorMessage = data.message || 'Error desconocido del servidor';
        console.error('❌ Error del servidor:', errorMessage);
        showSnackbar(`❌ Error al guardar el tipo de enfermedad: ${errorMessage}`, 'error');
      }
    } catch (error) {
      console.error('❌ Error completo en saveDiseaseType:', error);
      showSnackbar(`❌ Error de conexión: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  // 🗑️ FUNCIÓN: Abrir confirmación de eliminación
  const openDeleteConfirmation = (disType) => {
    setDeleteDialog({
      open: true,
      diseaseType: disType,
      loading: false,
    });
  };

  // 🗑️ FUNCIÓN: Eliminar tipo de enfermedad
  const confirmDeleteDiseaseType = async () => {
    if (!deleteDialog.diseaseType) return;

    const id = deleteDialog.diseaseType.dst_id;

    const user = getCurrentUser();
    if (!user) {
      showSnackbar('⚠️ Usuario no autenticado. Por favor, inicie sesión nuevamente.', 'error');
      return;
    }

    console.log('🗑️ Iniciando eliminación de tipo de enfermedad:', id, 'por usuario:', user);

    setDeleteDialog((prev) => ({ ...prev, loading: true }));

    try {
      const headers = getRequestHeaders();
      if (!headers) {
        showSnackbar('❌ No se pudieron obtener los headers de autenticación.', 'error');
        setDeleteDialog((prev) => ({ ...prev, loading: false }));
        return;
      }

      const response = await fetch(
        `http://127.0.0.1:5000/clinic/DiseaseType/delete/${id}/${user}`,
        {
          method: 'DELETE',
          headers: headers,
        },
      );

      console.log('📡 Delete response status:', response.status);

      const data = await response.json();
      console.log('📡 Delete response data:', data);

      if (response.ok && data.result) {
        showSnackbar('✅ Tipo de enfermedad eliminado correctamente', 'success');
        setDeleteDialog({ open: false, diseaseType: null, loading: false });
        await loadDiseaseType(); // Recargar lista después de eliminar
      } else {
        const errorMessage = data.message || 'Error desconocido del servidor';
        console.error('❌ Error al eliminar tipo de enfermedad:', errorMessage);
        showSnackbar(`❌ Error al eliminar tipo de enfermedad: ${errorMessage}`, 'error');
        setDeleteDialog((prev) => ({ ...prev, loading: false }));
      }
    } catch (error) {
      console.error('❌ Error completo en deleteDiseaseType:', error);
      showSnackbar(`❌ Error de conexión al eliminar: ${error.message}`, 'error');
      setDeleteDialog((prev) => ({ ...prev, loading: false }));
    }
  };

  // 🗑️ Cancelar eliminación
  const cancelDelete = () => {
    setDeleteDialog({ open: false, diseaseType: null, loading: false });
  };

  // 🔄 Funciones de manejo de diálogos
  const openCreateDialog = () => {
    setDialogMode('create');
    resetForm();
    setErrors({});
    setOpenDialog(true);
  };

  const openViewDialog = (disType) => {
    setDialogMode('view');
    setSelectedDiseaseType(disType);
    setFormData({
      dst_id: disType.dst_id || '',
      dst_name: disType.dst_name || '',
      dst_description: disType.dst_description || ''
    });
    setErrors({});
    setOpenDialog(true);
  };

  const openEditDialog = (disType) => {
    setDialogMode('edit');
    setSelectedDiseaseType(disType);
    setFormData({
      dst_id: disType.dst_id || '',
      dst_name: disType.dst_name || '',
      dst_description: disType.dst_description || '',
    });
    setErrors({});
    setOpenDialog(true);
  };

  // 🔄 Limpiar formulario
  const resetForm = () => {
    setFormData({
      dst_id: '', // solo se usará en modo edición
      dst_name: '',
      dst_description: '',
    });
    setSelectedDiseaseType(null);
    setErrors({});
  };

  // 📨 Función para mostrar mensajes
  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  // 🔍 Filtrar usuarios según término de búsqueda
  const filteredDiseaseType = diseaseType.filter((disType) =>
    disType.dst_name?.toLowerCase().includes(searchTerm.toLowerCase()),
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
      formData.dst_name.trim() &&
      formData.dst_description.trim() &&
      (dialogMode !== 'edit' || formData.dst_id) // dst_id requerido solo en edición
    );
  };

  return (
    <PageContainer
      title="Gestión de tipos de enfermedades"
      description="Administración de tipos de enfermedades del sistema CERAGEN"
    >
      {/* 🍞 Breadcrumb */}
      <Breadcrumb title="Gestión de Tipos de enfermedades" items={BCrumb} />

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
              <br />• Tipos de enfermedades cargados: {debugInfo.usersLoaded}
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
                Gestión de tipos de enfermedades
              </Typography>
              <Typography variant="subtitle1" color="textSecondary">
                Administra los tipos de enfermedades del sistema de Centro Médico CERAGEN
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
                Nuevo tipo de enfermedad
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
            placeholder="Buscar por nombre del tipo de enfermedad..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: <IconSearch size={20} style={{ marginRight: 8 }} />,
            }}
            variant="outlined"
          />
        </Box>

        {/* 📊 Tabla de tipos de enfermedades */}
        <Paper variant="outlined">
          <TableContainer>
            <Table aria-label="tabla de tipos de enfermedades" sx={{ whiteSpace: 'nowrap' }}>
              <TableHead>
                <TableRow>
                  <TableCell>
                    <Typography variant="h6">ID</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="h6">Tipo de la enfermedad</Typography>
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
                        Cargando los tipos de enfermedades...
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : filteredDiseaseType.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="textSecondary">
                        {searchTerm
                          ? 'No se encontraron tipos de enfermedades que coincida con la búsqueda'
                          : 'No hay tipos de enfermedades registrados'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredDiseaseType.map((disType) => (
                    <TableRow key={disType.dst_id}>
                      <TableCell>
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Avatar
                            sx={{
                              bgcolor: (theme) => theme.palette.primary.main,
                              width: 35,
                              height: 35,
                            }}
                          >
                            {disType.dst_id}
                          </Avatar>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2">{disType.dst_name || 'Sin nombre'}</Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2">
                          {disType.dst_description || 'Sin descripcion'}
                        </Typography>
                      </TableCell>

                      {/* Estado */}
                      <TableCell>{getStatusChip(Boolean(disType.dst_state))}</TableCell>

                      <TableCell align="center">
                        <Stack direction="row" spacing={1} justifyContent="center">
                          <Tooltip title="Editar">
                            <IconButton
                              size="small"
                              onClick={() => openEditDialog(disType)}
                              color="info"
                            >
                              <IconEdit />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Ver detalles">
                            <IconButton
                              size="small"
                              onClick={() => openViewDialog(disType)}
                              color="info"
                            >
                              <IconEye />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Eliminar tipo de enfermedad">
                            <IconButton
                              size="small"
                              onClick={() => openDeleteConfirmation(disType)}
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
                  {diseaseType.filter((u) => u.dst_state !== false).length}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Tipos de enfermedades activos
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Box>
      </Paper>

      {/* 📝 Diálogo para crear/editar/ver tipo de enfermedad */}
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
                ? 'Crear Nuevo tipo de enfermedad'
                : dialogMode === 'edit'
                ? 'Editar tipo de enfermedad'
                : 'Ver tipo de enfermedad'}
            </Typography>
          </Stack>

          {dialogMode === 'edit' && selectedDiseaseType && (
            <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
              Editando el tipo de enfermedad: {selectedDiseaseType.dst_name} (ID:{' '}
              {selectedDiseaseType.dst_id})
            </Typography>
          )}
        </DialogTitle>

        <DialogContent>
          <Grid container spacing={3} sx={{ mt: 1 }}>

            {/* ✅ CAMPO: ID (solo en view) */}
            {dialogMode === 'view' && (
              <Grid item xs={12}>
                <CustomFormLabel htmlFor="dst_id">ID:</CustomFormLabel>
                <CustomTextField
                  disabled
                  id="dst_id"
                  fullWidth
                  value={formData.dst_id}
                  variant="outlined"
                  error={!!errors.dst_id}
                  helperText={errors.dst_id || 'Este Id único para este tipo de enfermedad'}
                />
              </Grid>
            )}

            {/* ✅ CAMPO: Nombre*/}
            <Grid item xs={12}>
              <CustomFormLabel htmlFor="dst_name">Nombre *</CustomFormLabel>
              <CustomTextField
                id="dst_name"
                disabled={dialogMode === 'view'}
                fullWidth
                value={formData.dst_name}
                onChange={(e) => {
                  setFormData({ ...formData, dst_name: e.target.value });
                  // Limpiar error si existía
                  if (errors.dst_name) {
                    setErrors({ ...errors, dst_name: '' });
                  }
                }}
                placeholder="LLene este campo con el nombre del tipo de enfermedad "
                variant="outlined"
                error={!!errors.dst_name}
                helperText={
                  errors.dst_name || 'Se usa para el nombre del tipo de enfermedad'
                }
              />
            </Grid>

            {/* ✅ CAMPO: Descripción*/}
            <Grid item xs={12}>
              <CustomFormLabel htmlFor="dst_description">Descripción *</CustomFormLabel>
              <CustomTextField
                id="dst_description"
                disabled={dialogMode === 'view'}
                fullWidth
                value={formData.dst_description}
                onChange={(e) => {
                  setFormData({ ...formData, dst_description: e.target.value });
                  // Limpiar error si existía
                  if (errors.dst_description) {
                    setErrors({ ...errors, dst_description: '' });
                  }
                }}
                placeholder="LLene este campo con la descripcion del tipo de enfermedad "
                variant="outlined"
                error={!!errors.dst_description}
                helperText={
                  errors.dst_description || 'Se usa para la descripcion del tipo de enfermedad'
                }
              />
            </Grid>

          </Grid>

          {/* 📊 Información adicional en modo edición */}
          {dialogMode === 'edit' && selectedDiseaseType && (
            <Alert severity="info" sx={{ mt: 3 }}>
              <Typography variant="body2">
                <strong>Información del tipo de enfermedad:</strong>
                <br />• ID: {selectedDiseaseType.dst_id}
                <br />• Nombre: {selectedDiseaseType.dst_name || 'No disponible'}
                <br />• Descripción: {selectedDiseaseType.dst_description || 'No disponible'}
                <br />• Estado: {selectedDiseaseType.dst_state !== false ? 'Activo' : 'Inactivo'}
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
              onClick={saveDiseaseType}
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
                ? 'Crear tipo de enfermedad'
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
            {deleteDialog.diseaseType && (
              <>
                ¿Está seguro de que desea eliminar este tipo de enfermedad{' '}
                <strong>{deleteDialog.diseaseType.dst_name}</strong>?
                <br />
                <br />
                <Alert severity="warning" sx={{ mt: 2 }}>
                  <Typography variant="body2">
                    <strong>⚠️ Advertencia:</strong>
                    <br />
                    Esta acción marcará al tipo de enfermedad como inactivo. El tipo de enfermedad podrá ser visto
                    únicamente desde la base de datos.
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
            onClick={confirmDeleteDiseaseType}
            disabled={deleteDialog.loading}
            startIcon={deleteDialog.loading ? <CircularProgress size={16} /> : <IconTrash />}
          >
            {deleteDialog.loading ? 'Eliminando...' : 'Eliminar Tipo de enfermedad'}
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

export default DiseaseTypeManagement;