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

const MedicalStaffManagement = () => {
  // 📋 Estados del componente
  const [personalMedico, setPersonalMedico] = useState([]);
  const [medTypes, setMedTypes] = useState([]);
  const [personas, setPersonas] = useState([]);

  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // 📋 Estados para formularios
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState('create');
  const [selectedMedicalStaff, setSelectedMedicalStaff] = useState(null);

  // 🗑️ Estados para confirmación de eliminación
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    medicalStaff: null,
    loading: false,
  });

  // 📋 Estados para mensajes
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  // 📋 Estados del formulario
  const [formData, setFormData] = useState({
    med_id: '', // solo se usará en modo edición
    med_person_id: '',
    med_type_id: '',
    med_registration_number: '',
    med_specialty: '',
  });

  // 🔄 Estados para validación
  const [errors, setErrors] = useState({});
  const [debugInfo, setDebugInfo] = useState({
    tokenExists: false,
    tokenLength: 0,
    usersLoaded: 0,
    rolesLoaded: 0,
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
    console.log('🔄 Componente MedicalStaffManagement montado');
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
      await Promise.all([loadPersonalMedico(), loadMedTypes(), loadPersonas()]);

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

  // 📥 FUNCIÓN: Cargar personal medico
  const loadPersonalMedico = async () => {
    console.log('🔄 Iniciando carga de personal médico...');

    try {
      const headers = getRequestHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/admin/MedicalStaff/list', {
        method: 'GET',
        headers: headers,
      });

      console.log('📡 Respuesta personal médico - Status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error en respuesta de personal médico:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ Datos de personal médico recibidos:', data);

      if (data.result && data.data && Array.isArray(data.data.data) && data.data.data.length > 0) {
        setPersonalMedico(data.data.data);
        setDebugInfo((prev) => ({ ...prev, usersLoaded: data.data.data.length }));
        console.log(`✅ ${data.data.data.length} personal médico cargado`);
      } else {
        console.warn('⚠️ Respuesta de personal médico sin datos válidos:', data);
        setPersonalMedico([]);
        showSnackbar('No se encontró personal médico', 'warning');
      }
    } catch (error) {
      console.error('❌ Error completo cargando al personal médico:', error);
      showSnackbar(`Error al cargar al personal médico: ${error.message}`, 'error');
      setPersonalMedico([]);
    }
  };

  // 📥 FUNCIÓN: Cargar tipos de medicos
  const loadMedTypes = async () => {
    console.log('🔄 Iniciando carga de tipos de medicos...');

    try {
      const headers = getRequestHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/admin/MedicPersonType/list', {
        method: 'GET',
        headers: headers,
      });

      console.log('📡 Respuesta tipos de medicos - Status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error en respuesta tipos de medicos:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ Datos de tipos de medicos recibidos:', data);

      if (data.result && data.data && Array.isArray(data.data.data)) {
        setMedTypes(data.data.data);
        setDebugInfo((prev) => ({ ...prev, rolesLoaded: data.data.data.length }));
        console.log(`✅ ${data.data.data.length} tipos de medicos cargados`);
      } else {
        console.warn('⚠️ Respuesta tipos de medicos sin datos válidos');
        setMedTypes([]);
      }
    } catch (error) {
      console.error('❌ Error cargando tipos de medicos:', error);
      showSnackbar(`Error al cargar tipos de medicos: ${error.message}`, 'warning');
      setMedTypes([]);
    }
  };

  // 📥 FUNCIÓN: Cargar personas
  const loadPersonas = async () => {
    console.log('🔄 Iniciando carga de personas...');

    try {
      const headers = getRequestHeaders();
      if (!headers) {
        console.error('❌ No se pudieron obtener headers válidos');
        return;
      }

      const response = await fetch('http://127.0.0.1:5000/admin/persons/list', {
        method: 'GET',
        headers: headers,
        mode: 'cors',
        cache: 'no-cache',
      });

      console.log('📡 Status de respuesta personas:', response.status);

      if (response.ok && response.status === 200) {
        const data = await response.json();
        console.log('✅ Respuesta completa del backend:', data);

        if (data.result === true) {
          let personsArray = null;

          // Manejar estructura anidada
          if (data.data && Array.isArray(data.data)) {
            personsArray = data.data;
          } else if (data.data && data.data.data && Array.isArray(data.data.data)) {
            if (data.data.result === true) {
              personsArray = data.data.data;
            } else {
              console.error('❌ Resultado interno es false:', data.data.message);
              showSnackbar(
                `Error interno del servidor: ${data.data.message || 'Sin mensaje'}`,
                'error',
              );
              setPersonas([]);
              return;
            }
          } else {
            console.error('❌ Estructura de datos no reconocida');
            showSnackbar('Error: Estructura de datos no reconocida del servidor', 'error');
            setPersonas([]);
            return;
          }

          if (personsArray && Array.isArray(personsArray)) {
            setPersonas(personsArray);
            setDebugInfo((prev) => ({ ...prev, personsLoaded: personsArray.length }));
            console.log('✅ Personas asignadas al estado correctamente');
            showSnackbar(`${personsArray.length} personas cargadas correctamente`, 'success');
          } else {
            console.error('❌ No se pudo obtener array válido de personas');
            setPersonas([]);
            showSnackbar('Error: No se encontraron datos válidos de personas', 'error');
          }
        } else {
          console.error('❌ Result principal es false:', data.message);
          setPersonas([]);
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

        setPersonas([]);
      }
    } catch (error) {
      console.error('❌ Error COMPLETO en loadPersons:', error);

      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        showSnackbar('Error de red. Verifique la conexión con el backend.', 'error');
      } else if (error.name === 'SyntaxError') {
        showSnackbar('Error de formato en respuesta del servidor.', 'error');
      } else {
        showSnackbar(`Error inesperado: ${error.message}`, 'error');
      }

      setPersonas([]);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.med_person_id) {
      newErrors.med_person_id = 'Debe seleccionar una persona';
    }

    if (!formData.med_type_id) {
      newErrors.med_type_id = 'Debe seleccionar un tipo de personal médico';
    }

    if (!formData.med_registration_number || !/^\d+$/.test(formData.med_registration_number)) {
      newErrors.med_registration_number = 'El número de registro debe ser un valor numérico';
    }

    if (!formData.med_specialty.trim()) {
      newErrors.med_specialty = 'La especialidad médica es requerida';
    }

    if (dialogMode === 'edit' && !formData.med_id) {
      newErrors.med_id = 'ID del personal médico requerido para la edición';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 💾 FUNCIÓN: Guardar Personal Medico (crear/editar)
  const saveMedicalStaff = async () => {
    console.log('🔍 Iniciando saveMedicalStaff con modo:', dialogMode);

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
          ? 'http://127.0.0.1:5000/admin/MedicalStaff/add'
          : 'http://127.0.0.1:5000/admin/MedicalStaff/update';

      const method = dialogMode === 'create' ? 'POST' : 'PATCH';

      // 🔧 FORMATO CORREGIDO según swagger
      let requestData;

      if (dialogMode === 'create') {
        requestData = {
          med_person_id: parseInt(formData.med_person_id),
          med_type_id: parseInt(formData.med_type_id),
          med_registration_number: formData.med_registration_number
            ? parseInt(formData.med_registration_number)
            : null,
          med_specialty: formData.med_specialty.trim(),
          user_process: getCurrentUser() || 'admin',
        };
      } else {
        requestData = {
          med_id: parseInt(formData.med_id),
          med_person_id: parseInt(formData.med_person_id),
          med_type_id: parseInt(formData.med_type_id),
          med_registration_number: formData.med_registration_number
            ? parseInt(formData.med_registration_number)
            : null,
          med_specialty: formData.med_specialty.trim(),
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
            ? '✅ Personal médico creado correctamente'
            : '✅ Personal médico actualizado correctamente',
          'success',
        );
        setOpenDialog(false);
        await loadPersonalMedico(); // Recargar lista
        resetForm();
      } else {
        const errorMessage = data.message || 'Error desconocido del servidor';
        console.error('❌ Error del servidor:', errorMessage);
        showSnackbar(`❌ Error al guardar el personal médico: ${errorMessage}`, 'error');
      }
    } catch (error) {
      console.error('❌ Error completo en saveMedicalStaff:', error);
      showSnackbar(`❌ Error de conexión: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  // 🗑️ FUNCIÓN: Abrir confirmación de eliminación
  const openDeleteConfirmation = (medStaff) => {
    setDeleteDialog({
      open: true,
      medicalStaff: medStaff,
      loading: false,
    });
  };

  // 🗑️ FUNCIÓN: Eliminar personal médico
  const confirmDeleteMedicalStaff = async () => {
    if (!deleteDialog.medicalStaff) return;

    const id = deleteDialog.medicalStaff.med_id;

    const user = getCurrentUser();
    if (!user) {
      showSnackbar('⚠️ Usuario no autenticado. Por favor, inicie sesión nuevamente.', 'error');
      return;
    }

    console.log('🗑️ Iniciando eliminación de personal médico:', id, 'por usuario:', user);

    setDeleteDialog((prev) => ({ ...prev, loading: true }));

    try {
      const headers = getRequestHeaders();
      if (!headers) {
        showSnackbar('❌ No se pudieron obtener los headers de autenticación.', 'error');
        setDeleteDialog((prev) => ({ ...prev, loading: false }));
        return;
      }

      const response = await fetch(
        `http://127.0.0.1:5000/admin/MedicalStaff/delete/${id}/${user}`,
        {
          method: 'DELETE',
          headers: headers,
        },
      );

      console.log('📡 Delete response status:', response.status);

      const data = await response.json();
      console.log('📡 Delete response data:', data);

      if (response.ok && data.result) {
        showSnackbar('✅ Personal médico eliminado correctamente', 'success');
        setDeleteDialog({ open: false, medicalStaff: null, loading: false });
        await loadPersonalMedico(); // Recargar lista después de eliminar
      } else {
        const errorMessage = data.message || 'Error desconocido del servidor';
        console.error('❌ Error al eliminar personal médico:', errorMessage);
        showSnackbar(`❌ Error al eliminar personal médico: ${errorMessage}`, 'error');
        setDeleteDialog((prev) => ({ ...prev, loading: false }));
      }
    } catch (error) {
      console.error('❌ Error completo en deleteUser:', error);
      showSnackbar(`❌ Error de conexión al eliminar: ${error.message}`, 'error');
      setDeleteDialog((prev) => ({ ...prev, loading: false }));
    }
  };

  // 🗑️ Cancelar eliminación
  const cancelDelete = () => {
    setDeleteDialog({ open: false, medicalStaff: null, loading: false });
  };

  // 🔄 Funciones de manejo de diálogos
  const openCreateDialog = () => {
    setDialogMode('create');
    resetForm();
    setErrors({});
    setOpenDialog(true);
  };

  const openViewDialog = (medStaff) => {
    setDialogMode('view');
    setSelectedMedicalStaff(medStaff);
    setFormData({
      med_id: medStaff.med_id || '',
      med_specialty: medStaff.med_specialty || '',
      med_registration_number: medStaff.med_registration_number || '',
      med_type_id: medStaff.med_type_id || '',
      med_person_id: medStaff.med_person_id || '',
    });
    setErrors({});
    setOpenDialog(true);
  };

  const openEditDialog = (medStaff) => {
    setDialogMode('edit');
    setSelectedMedicalStaff(medStaff);
    setFormData({
      med_id: medStaff.med_id || '',
      med_specialty: medStaff.med_specialty || '',
      med_registration_number: medStaff.med_registration_number || '',
      med_type_id: medStaff.med_type_id || '',
      med_person_id: medStaff.med_person_id || '',
    });
    setErrors({});
    setOpenDialog(true);
  };

  // 🔄 Limpiar formulario
  const resetForm = () => {
    setFormData({
      med_id: '',
      med_person_id: '',
      med_type_id: '',
      med_registration_number: '',
      med_specialty: '',
    });
    setSelectedMedicalStaff(null);
    setErrors({});
  };

  // 📨 Función para mostrar mensajes
  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  // 🔍 Filtrar usuarios según término de búsqueda
  const filteredMedicalStaff = personalMedico.filter((medStaff) =>
    medStaff.med_specialty?.toLowerCase().includes(searchTerm.toLowerCase()),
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
      formData.med_specialty.trim() &&
      formData.med_registration_number > 0 &&
      formData.med_person_id &&
      formData.med_type_id &&
      (dialogMode !== 'edit' || formData.med_id) // med_id requerido solo en edición
    );
  };

  const getPersonFullName = (personId) => {
    const person = personas.find((p) => p.per_id === personId);
    return person ? `${person.per_names} ${person.per_surnames}` : 'Sin datos de persona';
  };

  return (
    <PageContainer
      title="Gestión del personal médico"
      description="Administración del personal médico del sistema CERAGEN"
    >
      {/* 🍞 Breadcrumb */}
      <Breadcrumb title="Gestión de Personal Médico" items={BCrumb} />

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
              <br />• Personal Médico cargados: {debugInfo.usersLoaded}
              <br />• Tipos cargados: {debugInfo.rolesLoaded}
              <br />• Personas cargadas: {debugInfo.personsLoaded}
              <br />• Última carga: {debugInfo.lastLoad || 'Nunca'}
              <br />• Usuario actual: {getCurrentUser() || 'No detectado'}
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Button size="small" onClick={loadInitialData} startIcon={<IconRefresh />}>
                Recargar Todo
              </Button>
              <Button size="small" onClick={loadPersonalMedico} sx={{ ml: 1 }} startIcon={<IconUsers />}>
                Solo el personal médico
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
                Gestión del Personal Médico
              </Typography>
              <Typography variant="subtitle1" color="textSecondary">
                Administra el personal médico del sistema de Centro Médico CERAGEN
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
                disabled={loading || personas.length === 0}
              >
                Nuevo Personal Médico
              </Button>
            </Stack>
          </Stack>
        </Box>

        {/* 🚨 Alert si no hay personas */}
        {personas.length === 0 && !loading && (
          <Alert
            severity="warning"
            sx={{ mb: 3 }}
            action={
              <Button
                color="inherit"
                size="small"
                onClick={loadPersonas}
                startIcon={<IconRefresh />}
              >
                Reintentar
              </Button>
            }
          >
            <Typography variant="h6" sx={{ mb: 1 }}>
              ⚠️ No se pudieron cargar las personas
            </Typography>
            <Typography variant="body2">
              Sin personas registradas no es posible crear personal médico. Verifique que el backend esté
              ejecutándose y que el token sea válido.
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
            placeholder="Buscar por especialidad del médico..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: <IconSearch size={20} style={{ marginRight: 8 }} />,
            }}
            variant="outlined"
          />
        </Box>

        {/* 📊 Tabla de personal medico */}
        <Paper variant="outlined">
          <TableContainer>
            <Table aria-label="tabla de personal médico" sx={{ whiteSpace: 'nowrap' }}>
              <TableHead>
                <TableRow>
                  <TableCell>
                    <Typography variant="h6">Médico</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="h6">Número Registro</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="h6">Especialidad</Typography>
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
                        Cargando el personal médico...
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : filteredMedicalStaff.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="textSecondary">
                        {searchTerm
                          ? 'No se encontró personal médico que coincida con la búsqueda'
                          : 'No hay personal médico registrado'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredMedicalStaff.map((medStaff) => (
                    <TableRow key={medStaff.med_id}>
                      <TableCell>
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Avatar
                            sx={{
                              bgcolor: (theme) => theme.palette.primary.main,
                              width: 35,
                              height: 35,
                            }}
                          >
                            {medStaff.med_type_id}
                          </Avatar>
                          <Box>
                            <Typography variant="h6" fontWeight="600">
                              {getPersonFullName(medStaff.med_person_id)}
                            </Typography>
                            <Typography color="textSecondary" variant="caption">
                              ID: {medStaff.med_id}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2">{medStaff.med_registration_number}</Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2">
                          {medStaff.med_specialty || 'Sin especialidad'}
                        </Typography>
                      </TableCell>

                      {/* Estado */}
                      <TableCell>{getStatusChip(Boolean(medStaff.med_state))}</TableCell>

                      <TableCell align="center">
                        <Stack direction="row" spacing={1} justifyContent="center">
                          <Tooltip title="Editar">
                            <IconButton
                              size="small"
                              onClick={() => openEditDialog(medStaff)}
                              color="info"
                            >
                              <IconEdit />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Ver detalles">
                            <IconButton
                              size="small"
                              onClick={() => openViewDialog(medStaff)}
                              color="info"
                            >
                              <IconEye />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Eliminar personal médico">
                            <IconButton
                              size="small"
                              onClick={() => openDeleteConfirmation(medStaff)}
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
                  {personalMedico.filter((u) => u.med_state !== false).length}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Personal Médico Activo
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="h4" color="success.main">
                  {medTypes.length}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Tipos de Médicos disponibles
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="h4" color="secondary.main">
                  {personas.length}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Personas Registradas
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Box>
      </Paper>

      {/* 📝 Diálogo para crear/editar/ver personal médico */}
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
                ? 'Crear Nuevo Personal Médico'
                : dialogMode === 'edit'
                ? 'Editar Personal Médico'
                : 'Ver Personal Médico'}
            </Typography>
          </Stack>

          {dialogMode === 'edit' && selectedMedicalStaff && (
            <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
              Editando Personal Médico: {getPersonFullName(selectedMedicalStaff.med_person_id)} (ID:{' '}
              {selectedMedicalStaff.med_id})
            </Typography>
          )}
        </DialogTitle>

        <DialogContent>
          {/* 🚨 Alert si no hay personas en el diálogo */}
          {personas.length === 0 && (
            <Alert severity="error" sx={{ mb: 2 }}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <IconAlertTriangle size={20} />
                <Box>
                  <Typography variant="body2" fontWeight="600">
                    No hay personas disponibles
                  </Typography>
                  <Typography variant="caption">
                    No es posible crear personal médico sin personas registradas. Contacte al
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
                <CustomFormLabel htmlFor="med_id">ID:</CustomFormLabel>
                <CustomTextField
                  disabled
                  id="med_id"
                  fullWidth
                  value={formData.med_id}
                  variant="outlined"
                  error={!!errors.med_id}
                  helperText={errors.med_id || 'Este Id único para este personal médico'}
                />
              </Grid>
            )}

            {/* ✅ CAMPO: Selección de Persona */}
            <Grid item xs={12}>
              <FormControl fullWidth error={!!errors.med_person_id}>
                <InputLabel>Persona *</InputLabel>
                <Select
                  value={formData.med_person_id}
                  onChange={(e) => {
                    const selectedPerson = personas.find((p) => p.per_id === e.target.value);
                    console.log('🔍 Persona seleccionada:', selectedPerson);
                    setFormData({
                      ...formData,
                      med_person_id: e.target.value,
                    });
                    // Limpiar error si existía
                    if (errors.med_person_id) {
                      setErrors({ ...errors, med_person_id: '' });
                    }
                  }}
                  disabled={dialogMode === 'view' || personas.length === 0}
                  label="Persona"
                >
                  <MenuItem value="">
                    <em>
                      {personas.length === 0
                        ? 'No hay personas disponibles'
                        : `Seleccionar persona (${personas.length} disponibles)`}
                    </em>
                  </MenuItem>
                  {personas.map((person) => (
                    <MenuItem key={person.per_id} value={person.per_id}>
                      <Box>
                        <Typography variant="body2" fontWeight="600">
                          {person.per_names} {person.per_surnames}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          Cédula: {person.per_identification}
                          {person.per_mail && ` • Email: ${person.per_mail}`}
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
                {errors.med_person_id && (
                  <Typography variant="caption" color="error" sx={{ mt: 1 }}>
                    {errors.med_person_id}
                  </Typography>
                )}
              </FormControl>
            </Grid>

            {/* ✅ CAMPO: Numero de registro*/}
            <Grid item xs={12}>
              <CustomFormLabel htmlFor="med_registration_number">
                Número de Registro de Título *
              </CustomFormLabel>
              <CustomTextField
                id="med_registration_number"
                disabled={dialogMode === 'view'}
                type="number"
                value={formData.med_registration_number}
                fullWidth
                onChange={(e) => {
                  setFormData({ ...formData, med_registration_number: e.target.value });
                  // Limpiar error si existía
                  if (errors.med_registration_number) {
                    setErrors({ ...errors, med_registration_number: '' });
                  }
                }}
                placeholder="Llene este campo solo con dígitos numéricos"
                variant="outlined"
                error={!!errors.med_registration_number}
                helperText={
                  errors.med_registration_number ||
                  'Se usa para verificar que el título de la persona'
                }
              />
            </Grid>

            {/* ✅ CAMPO: Especialidad*/}
            <Grid item xs={12}>
              <CustomFormLabel htmlFor="med_specialty">Especialidad *</CustomFormLabel>
              <CustomTextField
                id="med_specialty"
                disabled={dialogMode === 'view'}
                fullWidth
                value={formData.med_specialty}
                onChange={(e) => {
                  setFormData({ ...formData, med_specialty: e.target.value });
                  // Limpiar error si existía
                  if (errors.med_specialty) {
                    setErrors({ ...errors, med_specialty: '' });
                  }
                }}
                placeholder="Llene este campo con la especialidad del personal médico"
                variant="outlined"
                error={!!errors.med_specialty}
                helperText={
                  errors.med_specialty || 'Se usa para verificar la especialidad del personal médico'
                }
              />
            </Grid>

            {/* ✅ CAMPO: Tipo de medico */}
            <Grid item xs={12}>
              <FormControl fullWidth error={!!errors.med_type_id}>
                <InputLabel>Tipo de Médico *</InputLabel>
                <Select
                  value={formData.med_type_id}
                  onChange={(e) => {
                    setFormData({ ...formData, med_type_id: e.target.value });
                    // Limpiar error si existía
                    if (errors.med_type_id) {
                      setErrors({ ...errors, med_type_id: '' });
                    }
                  }}
                  disabled={dialogMode === 'view'}
                  label="Tipo de Médico"
                >
                  <MenuItem value="">
                    <em>Seleccionar el tipo de médico</em>
                  </MenuItem>
                  {medTypes.map((medType) => (
                    <MenuItem key={medType.mpt_id} value={medType.mpt_id}>
                      <Box>
                        <Typography variant="body2" fontWeight="600">
                          {medType.mpt_name}
                        </Typography>
                        {medType.mpt_description && (
                          <Typography variant="caption" color="textSecondary">
                            {medType.mpt_description}
                          </Typography>
                        )}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
                {errors.med_type_id && (
                  <Typography variant="caption" color="error" sx={{ mt: 1 }}>
                    {errors.med_type_id}
                  </Typography>
                )}
              </FormControl>
            </Grid>
          </Grid>

          {/* 📊 Información adicional en modo edición */}
          {dialogMode === 'edit' && selectedMedicalStaff && (
            <Alert severity="info" sx={{ mt: 3 }}>
              <Typography variant="body2">
                <strong>Información del personal médico:</strong>
                <br />• ID: {selectedMedicalStaff.med_id}
                <br />• Especialidad: {selectedMedicalStaff.med_specialty || 'No disponible'}
                <br />• Estado: {selectedMedicalStaff.med_state !== false ? 'Activo' : 'Inactivo'}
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
              onClick={saveMedicalStaff}
              disabled={loading || !isFormValid() || personas.length === 0}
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
                ? 'Crear Personal Médico'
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
            {deleteDialog.medicalStaff && (
              <>
                ¿Está seguro de que desea eliminar este personal médico{' '}
                <strong>{getPersonFullName(deleteDialog.medicalStaff.med_person_id)}</strong>?
                <br />
                <br />
                <Alert severity="warning" sx={{ mt: 2 }}>
                  <Typography variant="body2">
                    <strong>⚠️ Advertencia:</strong>
                    <br />
                    Esta acción marcará al personal médico como inactivo. El personal médico podrá ser visto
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
            onClick={confirmDeleteMedicalStaff}
            disabled={deleteDialog.loading}
            startIcon={deleteDialog.loading ? <CircularProgress size={16} /> : <IconTrash />}
          >
            {deleteDialog.loading ? 'Eliminando...' : 'Eliminar Personal Médico'}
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

export default MedicalStaffManagement;