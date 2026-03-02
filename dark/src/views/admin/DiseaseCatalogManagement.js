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

const DiseaseCatalogManagement = () => {
  // 📋 Estados del componente
  const [diseaseCatalog, setDiseaseCatalog] = useState([]);
  const [diseaseType, setDiseaseType] = useState([]);

  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // 📋 Estados para formularios
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState('create');
  const [selectedDiseaseCatalog, setSelectedDiseaseCatalog] = useState(null);

  // 🗑️ Estados para confirmación de eliminación
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    diseaseCatalog: null,
    loading: false,
  });

  // 📋 Estados para mensajes
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  // 📋 Estados del formulario
  const [formData, setFormData] = useState({
    dis_id: '', // solo se usará en modo edición
    dis_name: '',
    dis_description: '',
    dis_type_id: ''
  });

  // 🔄 Estados para validación
  const [errors, setErrors] = useState({});
  const [debugInfo, setDebugInfo] = useState({
    tokenExists: false,
    tokenLength: 0,
    usersLoaded: 0,
    personsLoaded: 0,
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
    console.log('🔄 Componente diseaseCatalogManagement montado');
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
      await Promise.all([loadDiseaseCatalog(), loadDiseaseType()]);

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

  // 📥 FUNCIÓN: Cargar catalogo de enfermedades
  const loadDiseaseCatalog = async () => {
    console.log('🔄 Iniciando carga del catalogo de enfermedades...');

    try {
      const headers = getRequestHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/clinic/DiseaseCatalog/list', {
        method: 'GET',
        headers: headers,
      });

      console.log('📡 Respuesta catalogo de enfermedades - Status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error en respuesta del catalogo de enfermedades:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ Datos de catalogo de enfermedades recibido:', data);

      if (data.result && data.data && Array.isArray(data.data.data) && data.data.data.length > 0) {
        setDiseaseCatalog(data.data.data);
        setDebugInfo((prev) => ({ ...prev, usersLoaded: data.data.data.length }));
        console.log(`✅ ${data.data.data.length} catalogo de enfermedades cargado`);
      } else {
        console.warn('⚠️ Respuesta de catalogo de enfermedades sin datos válidos:', data);
        setDiseaseCatalog([]);
        showSnackbar('No se encontró el catalogo de enfermedades', 'warning');
      }
    } catch (error) {
      console.error('❌ Error completo cargando el catalogo de enfermedades:', error);
      showSnackbar(`Error al cargar el catalogo de enfermedades: ${error.message}`, 'error');
      setDiseaseCatalog([]);
    }
  };

  // 📥 FUNCIÓN: Cargar tipos de enfermedades
  const loadDiseaseType = async () => {
    console.log('🔄 Iniciando carga de tipos de enfermedades...');

    try {
      const headers = getRequestHeaders();
      if (!headers) {
        console.error('❌ No se pudieron obtener headers válidos');
        return;
      }

      const response = await fetch('http://127.0.0.1:5000/clinic/DiseaseType/list', {
        method: 'GET',
        headers: headers,
        mode: 'cors',
        cache: 'no-cache',
      });

      console.log('📡 Status de respuesta de tipos de enfermedades :', response.status);

      if (response.ok && response.status === 200) {
        const data = await response.json();
        console.log('✅ Respuesta completa del backend:', data);

        if (data.result === true) {
          let diseaseTypeArray = null;

          // Manejar estructura anidada
          if (data.data && Array.isArray(data.data)) {
            diseaseTypeArray = data.data;
          } else if (data.data && data.data.data && Array.isArray(data.data.data)) {
            if (data.data.result === true) {
              diseaseTypeArray = data.data.data;
            } else {
              console.error('❌ Resultado interno es false:', data.data.message);
              showSnackbar(
                `Error interno del servidor: ${data.data.message || 'Sin mensaje'}`,
                'error',
              );
              setDiseaseType([]);
              return;
            }
          } else {
            console.error('❌ Estructura de datos no reconocida');
            showSnackbar('Error: Estructura de datos no reconocida del servidor', 'error');
            setDiseaseType([]);
            return;
          }

          if (diseaseTypeArray && Array.isArray(diseaseTypeArray)) {
            setDiseaseType(diseaseTypeArray);
            setDebugInfo((prev) => ({ ...prev, personsLoaded: diseaseTypeArray.length }));
            console.log('✅ tipos de enfermedades asignadas al estado correctamente');
            showSnackbar(`${diseaseTypeArray.length} tipos de enfermedades cargadas correctamente`, 'success');
          } else {
            console.error('❌ No se pudo obtener array válido de tipos de enfermedades');
            setDiseaseType([]);
            showSnackbar('Error: No se encontraron datos válidos de tipos de enfermedades', 'error');
          }
        } else {
          console.error('❌ Result principal es false:', data.message);
          setDiseaseType([]);
          showSnackbar(`Error del servidor: ${data.message || 'Sin mensaje de error'}`, 'error');
        }
      } else {
        const errorText = await response.text();
        console.error('❌ Error HTTP en personas:', {
          status: response.status,
          statusText: response.statusText,
          errorText: errorText,
        });

        if (response.status === 401 || response.status === 403) {
          showSnackbar('Error de autenticación. Token inválido o expirado.', 'error');
          localStorage.removeItem('token');
          setTimeout(() => (window.location.href = '/auth/login'), 2000);
        } else {
          showSnackbar(`Error HTTP ${response.status}: ${errorText}`, 'error');
        }

        setDiseaseType([]);
      }
    } catch (error) {
      console.error('❌ Error COMPLETO en loadDiseaseType:', error);

      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        showSnackbar('Error de red. Verifique la conexión con el backend.', 'error');
      } else if (error.name === 'SyntaxError') {
        showSnackbar('Error de formato en respuesta del servidor.', 'error');
      } else {
        showSnackbar(`Error inesperado: ${error.message}`, 'error');
      }

      setDiseaseType([]);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.dis_type_id) {
      newErrors.dis_type_id = 'Debe seleccionar un tipo de enfermedad';
    }

    if (!formData.dis_name.trim()) {
      newErrors.dis_name = 'El nombre de la enfermedad es requerido';
    }

    if (!formData.dis_description.trim()) {
      newErrors.dis_description = 'La descripcion de la enfermedad es requerida';
    }

    if (dialogMode === 'edit' && !formData.dis_id) {
      newErrors.med_id = 'ID de la enfermedad es requerido para la edición';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 💾 FUNCIÓN: Guardar enfermedad (crear/editar)
  const saveDiseaseCatalog = async () => {
    console.log('🔍 Iniciando saveDiseaseCatalog con modo:', dialogMode);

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
          ? 'http://127.0.0.1:5000/clinic/DiseaseCatalog/add'
          : 'http://127.0.0.1:5000/clinic/DiseaseCatalog/update';

      const method = dialogMode === 'create' ? 'POST' : 'PATCH';

      // 🔧 FORMATO CORREGIDO según swagger
      let requestData;

      if (dialogMode === 'create') {
        requestData = {
          dis_name: formData.dis_name.trim(),
          dis_description: formData.dis_description.trim(),
          dis_type_id: parseInt(formData.dis_type_id),
          user_process: getCurrentUser() || 'admin',
        };
      } else {
        requestData = {
          dis_id: parseInt(formData.dis_id),
          dis_name: formData.dis_name.trim(),
          dis_description: formData.dis_description.trim(),
          dis_type_id: parseInt(formData.dis_type_id),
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
            ? '✅ Enfermedad agregada correctamente'
            : '✅ Enfermedad actualizada correctamente',
          'success',
        );
        setOpenDialog(false);
        await loadDiseaseCatalog(); // Recargar lista
        resetForm();
      } else {
        const errorMessage = data.message || 'Error desconocido del servidor';
        console.error('❌ Error del servidor:', errorMessage);
        showSnackbar(`❌ Error al guardar la enfermedad: ${errorMessage}`, 'error');
      }
    } catch (error) {
      console.error('❌ Error completo en saveDiseaseCatalog:', error);
      showSnackbar(`❌ Error de conexión: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  // 🗑️ FUNCIÓN: Abrir confirmación de eliminación
  const openDeleteConfirmation = (disCatalog) => {
    setDeleteDialog({
      open: true,
      diseaseCatalog: disCatalog,
      loading: false,
    });
  };

  // 🗑️ FUNCIÓN: Eliminar enfermedad
  const confirmDeleteDiseaseCatalog = async () => {
    if (!deleteDialog.diseaseCatalog) return;

    const id = deleteDialog.diseaseCatalog.dis_id;

    const user = getCurrentUser();
    if (!user) {
      showSnackbar('⚠️ Usuario no autenticado. Por favor, inicie sesión nuevamente.', 'error');
      return;
    }

    console.log('🗑️ Iniciando eliminación de enfermedad:', id, 'por usuario:', user);

    setDeleteDialog((prev) => ({ ...prev, loading: true }));

    try {
      const headers = getRequestHeaders();
      if (!headers) {
        showSnackbar('❌ No se pudieron obtener los headers de autenticación.', 'error');
        setDeleteDialog((prev) => ({ ...prev, loading: false }));
        return;
      }

      const response = await fetch(
        `http://127.0.0.1:5000/clinic/DiseaseCatalog/delete/${id}/${user}`,
        {
          method: 'DELETE',
          headers: headers,
        },
      );

      console.log('📡 Delete response status:', response.status);

      const data = await response.json();
      console.log('📡 Delete response data:', data);

      if (response.ok && data.result) {
        showSnackbar('✅ Enfermedad eliminada correctamente', 'success');
        setDeleteDialog({ open: false, diseaseCatalog: null, loading: false });
        await loadDiseaseCatalog(); // Recargar lista después de eliminar
      } else {
        const errorMessage = data.message || 'Error desconocido del servidor';
        console.error('❌ Error al eliminar enfermedad:', errorMessage);
        showSnackbar(`❌ Error al eliminar enfermedad: ${errorMessage}`, 'error');
        setDeleteDialog((prev) => ({ ...prev, loading: false }));
      }
    } catch (error) {
      console.error('❌ Error completo en deleteDiseaseCatalog:', error);
      showSnackbar(`❌ Error de conexión al eliminar: ${error.message}`, 'error');
      setDeleteDialog((prev) => ({ ...prev, loading: false }));
    }
  };

  // 🗑️ Cancelar eliminación
  const cancelDelete = () => {
    setDeleteDialog({ open: false, diseaseCatalog: null, loading: false });
  };

  // 🔄 Funciones de manejo de diálogos
  const openCreateDialog = () => {
    setDialogMode('create');
    resetForm();
    setErrors({});
    setOpenDialog(true);
  };

  const openViewDialog = (disCatalog) => {
    setDialogMode('view');
    setSelectedDiseaseCatalog(disCatalog);
    setFormData({
      dis_id: disCatalog.dis_id || '',
      dis_name: disCatalog.dis_name || '',
      dis_description: disCatalog.dis_description || '',
      dis_type_id: disCatalog.dis_type_id || ''
    });
    setErrors({});
    setOpenDialog(true);
  };

  const openEditDialog = (disCatalog) => {
    setDialogMode('edit');
    setSelectedDiseaseCatalog(disCatalog);
    setFormData({
      dis_id: disCatalog.dis_id || '',
      dis_name: disCatalog.dis_name || '',
      dis_description: disCatalog.dis_description || '',
      dis_type_id: disCatalog.dis_type_id || ''
    });
    setErrors({});
    setOpenDialog(true);
  };

  // 🔄 Limpiar formulario
  const resetForm = () => {
    setFormData({
      dis_id: '',
      dis_name: '',
      dis_description: '',
      dis_type_id: ''
    });
    setSelectedDiseaseCatalog(null);
    setErrors({});
  };

  // 📨 Función para mostrar mensajes
  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  // 🔍 Filtrar usuarios según término de búsqueda
  const filteredDiseaseCatalog = diseaseCatalog.filter((disCatalog) =>
    disCatalog.dis_name?.toLowerCase().includes(searchTerm.toLowerCase()),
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
      formData.dis_name.trim() &&
      formData.dis_description.trim() &&
      formData.dis_type_id &&
      (dialogMode !== 'edit' || formData.dis_id) // dis_id requerido solo en edición
    );
  };

  const getDiseaseTypeName = (disId) => {
    const disease = diseaseType.find((p) => p.dst_id === disId);
    return disease ? `${disease.dst_name}` : 'Sin datos del tipo de enfermedad';
  };

  return (
    <PageContainer
      title="Gestión del catálogo de enfermedades"
      description="Administración del catálogo de enfermedades del sistema CERAGEN"
    >
      {/* 🍞 Breadcrumb */}
      <Breadcrumb title="Gestión del Catálogo de Enfermedades" items={BCrumb} />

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
              <br />• Enfermedades cargadas: {debugInfo.usersLoaded}
              <br />• Tipos de enfermedades cargadas: {debugInfo.personsLoaded}
              <br />• Última carga: {debugInfo.lastLoad || 'Nunca'}
              <br />• Usuario actual: {getCurrentUser() || 'No detectado'}
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Button size="small" onClick={loadInitialData} startIcon={<IconRefresh />}>
                Recargar Todo
              </Button>
              <Button
                size="small"
                onClick={loadDiseaseCatalog}
                sx={{ ml: 1 }}
                startIcon={<IconUsers />}
              >
                Solo las enfermedades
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
                Gestión del Catálogo de Enfermedades
              </Typography>
              <Typography variant="subtitle1" color="textSecondary">
                Administra el catálogo de enfermedades del sistema de Centro Médico CERAGEN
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
                disabled={loading || diseaseType.length === 0}
              >
                Nueva enfermedad
              </Button>
            </Stack>
          </Stack>
        </Box>

        {/* 🚨 Alert si no hay tipos de enfermedades */}
        {diseaseType.length === 0 && !loading && (
          <Alert
            severity="warning"
            sx={{ mb: 3 }}
            action={
              <Button
                color="inherit"
                size="small"
                onClick={loadDiseaseType}
                startIcon={<IconRefresh />}
              >
                Reintentar
              </Button>
            }
          >
            <Typography variant="h6" sx={{ mb: 1 }}>
              ⚠️ No se pudieron cargar los tipos de enfermedades
            </Typography>
            <Typography variant="body2">
              Sin tipos de enfermedades registradas no es posible crear una enfermedad. 
              Verifique que el backend esté ejecutándose y que el token sea válido.
            </Typography>
          </Alert>
        )}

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
            placeholder="Buscar por nombre de enfermedad..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: <IconSearch size={20} style={{ marginRight: 8 }} />,
            }}
            variant="outlined"
          />
        </Box>

        {/* 📊 Tabla de catalogo de enfermedades */}
        <Paper variant="outlined">
          <TableContainer>
            <Table aria-label="tabla de enfermedades" sx={{ whiteSpace: 'nowrap' }}>
              <TableHead>
                <TableRow>
                  <TableCell>
                    <Typography variant="h6">Información</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="h6">Nombre</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="h6">Descripcion</Typography>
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
                        Cargando el catalogo de enfermedades...
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : filteredDiseaseCatalog.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="textSecondary">
                        {searchTerm
                          ? 'No se encontraron enfermedades que coincidan con la búsqueda'
                          : 'No hay enfermedades registradas'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredDiseaseCatalog.map((disCatalog) => (
                    <TableRow key={disCatalog.dis_id}>
                      <TableCell>
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Avatar
                            sx={{
                              bgcolor: (theme) => theme.palette.primary.main,
                              width: 35,
                              height: 35,
                            }}
                          >
                            {disCatalog.dis_id}
                          </Avatar>
                          <Box>
                            <Typography variant="h6" fontWeight="600">
                              {getDiseaseTypeName(disCatalog.dis_type_id)}
                            </Typography>
                            <Typography color="textSecondary" variant="caption">
                              ID: {disCatalog.dis_id}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2">
                          {disCatalog.dis_name || 'Sin nombre'}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2">
                          {disCatalog.dis_description || 'Sin descripción'}
                        </Typography>
                      </TableCell>

                      {/* Estado */}
                      <TableCell>{getStatusChip(Boolean(disCatalog.dis_state))}</TableCell>

                      <TableCell align="center">
                        <Stack direction="row" spacing={1} justifyContent="center">
                          <Tooltip title="Editar">
                            <IconButton
                              size="small"
                              onClick={() => openEditDialog(disCatalog)}
                              color="info"
                            >
                              <IconEdit />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Ver detalles">
                            <IconButton
                              size="small"
                              onClick={() => openViewDialog(disCatalog)}
                              color="info"
                            >
                              <IconEye />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Eliminar enfermedad">
                            <IconButton
                              size="small"
                              onClick={() => openDeleteConfirmation(disCatalog)}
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
                  {diseaseCatalog.filter((u) => u.dis_state !== false).length}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Enfermedades Activas
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="h4" color="secondary.main">
                  {diseaseType.length}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Tipos de enfermedades Registradas
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Box>
      </Paper>

      {/* 📝 Diálogo para crear/editar/ver enfermedad */}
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
                ? 'Crear Enfermedad'
                : dialogMode === 'edit'
                ? 'Editar Enfermedad'
                : 'Ver Enfermedad'}
            </Typography>
          </Stack>

          {dialogMode === 'edit' && selectedDiseaseCatalog && (
            <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
              Editando enfermedad: {selectedDiseaseCatalog.dis_name} (ID:{' '}
              {selectedDiseaseCatalog.dis_id})
            </Typography>
          )}
        </DialogTitle>

        <DialogContent>
          {/* 🚨 Alert si no hay tipos de enfermedades en el diálogo */}
          {diseaseType.length === 0 && (
            <Alert severity="error" sx={{ mb: 2 }}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <IconAlertTriangle size={20} />
                <Box>
                  <Typography variant="body2" fontWeight="600">
                    No hay tipos de enfermedades disponibles
                  </Typography>
                  <Typography variant="caption">
                    No es posible crear una enfermedad sin un tipo de enfermedad. Contacte al
                    administrador del sistema.
                  </Typography>
                </Box>
              </Stack>
            </Alert>
          )}

          <Grid container spacing={3} sx={{ mt: 1 }}>
            {/* ✅ CAMPO: ID (solo en view) */}
            {dialogMode === 'view' && (
              <Grid item xs={12}>
                <CustomFormLabel htmlFor="dis_id">ID:</CustomFormLabel>
                <CustomTextField
                  disabled
                  id="dis_id"
                  fullWidth
                  value={formData.dis_id}
                  variant="outlined"
                  error={!!errors.dis_id}
                  helperText={errors.dis_id || 'Este Id único para esta enfermedad'}
                />
              </Grid>
            )}

            {/* ✅ CAMPO: Selección de Tipo de enfermedad */}
            <Grid item xs={12}>
              <FormControl fullWidth error={!!errors.dis_type_id}>
                <InputLabel>Tipo de enfermedad *</InputLabel>
                <Select
                  value={formData.dis_type_id}
                  onChange={(e) => {
                    const selectedType = diseaseType.find((p) => p.dst_id === e.target.value);
                    console.log('🔍 Tipo de enfermedad seleccionada:', selectedType);
                    setFormData({
                      ...formData,
                      dis_type_id: e.target.value,
                    });
                    // Limpiar error si existía
                    if (errors.dis_type_id) {
                      setErrors({ ...errors, dis_type_id: '' });
                    }
                  }}
                  disabled={dialogMode === 'view' || diseaseType.length === 0}
                  label="Tipo de enfermedad"
                >
                  <MenuItem value="">
                    <em>
                      {diseaseType.length === 0
                        ? 'No hay tipos de enfermedades disponibles'
                        : `Seleccionar tipos de enfermedad (${diseaseType.length} disponibles)`}
                    </em>
                  </MenuItem>
                  {diseaseType.map((disType) => (
                    <MenuItem key={disType.dst_id} value={disType.dst_id}>
                      <Box>
                        <Typography variant="body2" fontWeight="600">
                          {disType.dst_name}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          Descripcion: {disType.dst_description}
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
                {errors.dis_type_id && (
                  <Typography variant="caption" color="error" sx={{ mt: 1 }}>
                    {errors.dis_type_id}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            
            {/* ✅ CAMPO: Nombre de la enfermedad */}
            <Grid item xs={12}>
              <CustomFormLabel htmlFor="dis_name">Nombre *</CustomFormLabel>
              <CustomTextField
                id="dis_name"
                disabled={dialogMode === 'view'}
                fullWidth
                value={formData.dis_name}
                onChange={(e) => {
                  setFormData({ ...formData, dis_name: e.target.value });
                  // Limpiar error si existía
                  if (errors.dis_name) {
                    setErrors({ ...errors, dis_name: '' });
                  }
                }}
                placeholder="LLene este campo con el nombre de la enfermedad"
                variant="outlined"
                error={!!errors.dis_name}
                helperText={
                  errors.dis_name || 'Se usa para el nombre de la enfermedad'
                }
              />
            </Grid>

            {/* ✅ CAMPO: Descripcion de la enfermedad*/}
            <Grid item xs={12}>
              <CustomFormLabel htmlFor="dis_description">Descripción *</CustomFormLabel>
              <CustomTextField
                id="dis_description"
                disabled={dialogMode === 'view'}
                fullWidth
                value={formData.dis_description}
                onChange={(e) => {
                  setFormData({ ...formData, dis_description: e.target.value });
                  // Limpiar error si existía
                  if (errors.dis_description) {
                    setErrors({ ...errors, dis_description: '' });
                  }
                }}
                placeholder="LLene este campo con la descripción de la enfermedad"
                variant="outlined"
                error={!!errors.dis_description}
                helperText={
                  errors.dis_description || 'Se usa para la descripción de la enfermedad'
                }
              />
            </Grid>

          </Grid>

          {/* 📊 Información adicional en modo edición */}
          {dialogMode === 'edit' && selectedDiseaseCatalog && (
            <Alert severity="info" sx={{ mt: 3 }}>
              <Typography variant="body2">
                <strong>Información de la enfermedad:</strong>
                <br />• ID: {selectedDiseaseCatalog.dis_id}
                <br />• Nombre: {selectedDiseaseCatalog.dis_name || 'No disponible'}
                <br />• Descripcion: {selectedDiseaseCatalog.dis_description || 'No disponible'}
                <br />• Estado: {selectedDiseaseCatalog.dis_state !== false ? 'Activo' : 'Inactivo'}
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
              onClick={saveDiseaseCatalog}
              disabled={loading || !isFormValid() || diseaseType.length === 0}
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
                ? 'Crear Enfermedad'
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
            {deleteDialog.diseaseCatalog && (
              <>
                ¿Está seguro de que desea eliminar esta enfermedad{' '}
                <strong>{deleteDialog.diseaseCatalog.dis_name}</strong>?
                <br />
                <br />
                <Alert severity="warning" sx={{ mt: 2 }}>
                  <Typography variant="body2">
                    <strong>⚠️ Advertencia:</strong>
                    <br />
                    Esta acción marcará la enfermedad como inactiva. La enfermedad podrá ser vista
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
            onClick={confirmDeleteDiseaseCatalog}
            disabled={deleteDialog.loading}
            startIcon={deleteDialog.loading ? <CircularProgress size={16} /> : <IconTrash />}
          >
            {deleteDialog.loading ? 'Eliminando...' : 'Eliminar enfermedad'}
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

export default DiseaseCatalogManagement;