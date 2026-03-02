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
  IconShield,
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

const UserManagement = () => {
  // 📋 Estados del componente
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [persons, setPersons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // 📋 Estados para formularios
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState('create');
  const [selectedUser, setSelectedUser] = useState(null);

  // 🗑️ Estados para confirmación de eliminación
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    user: null,
    loading: false,
  });

  // 📋 Estados para mensajes
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  // 📋 Estados del formulario
  const [formData, setFormData] = useState({
    person_ci: '',
    person_mail: '',
    person_password: '',
    rol_id: '',
    person_id: '',
    id_career_period: 1,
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
    { to: '/security', title: 'Seguridad' },
    { title: 'Gestión de Usuarios' },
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

  // 🔄 Cargar datos iniciales
  useEffect(() => {
    console.log('🔄 Componente UserManagement montado');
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
      await Promise.all([loadUsers(), loadRoles(), loadPersons()]);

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

  // 📥 FUNCIÓN: Cargar usuarios
  const loadUsers = async () => {
    console.log('🔄 Iniciando carga de usuarios...');

    try {
      const headers = getRequestHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/user/list', {
        method: 'GET',
        headers: headers,
      });

      console.log('📡 Respuesta usuarios - Status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error en respuesta usuarios:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ Datos de usuarios recibidos:', data);

      if (data.result && Array.isArray(data.data)) {
        setUsers(data.data);
        setDebugInfo((prev) => ({ ...prev, usersLoaded: data.data.length }));
        console.log(`✅ ${data.data.length} usuarios cargados`);
      } else {
        console.warn('⚠️ Respuesta usuarios sin datos válidos:', data);
        setUsers([]);
        showSnackbar('No se encontraron usuarios', 'warning');
      }
    } catch (error) {
      console.error('❌ Error completo cargando usuarios:', error);
      showSnackbar(`Error al cargar usuarios: ${error.message}`, 'error');
      setUsers([]);
    }
  };

  // 📥 FUNCIÓN: Cargar roles
  const loadRoles = async () => {
    console.log('🔄 Iniciando carga de roles...');

    try {
      const headers = getRequestHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/RolSistem/list', {
        method: 'GET',
        headers: headers,
      });

      console.log('📡 Respuesta roles - Status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error en respuesta roles:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ Datos de roles recibidos:', data);

      if (data.result && Array.isArray(data.data)) {
        setRoles(data.data);
        setDebugInfo((prev) => ({ ...prev, rolesLoaded: data.data.length }));
        console.log(`✅ ${data.data.length} roles cargados`);
      } else {
        console.warn('⚠️ Respuesta roles sin datos válidos');
        setRoles([]);
      }
    } catch (error) {
      console.error('❌ Error cargando roles:', error);
      showSnackbar(`Error al cargar roles: ${error.message}`, 'warning');
      setRoles([]);
    }
  };

  // 📥 FUNCIÓN: Cargar personas - COPIADA DE LA VERSIÓN QUE FUNCIONA
  const loadPersons = async () => {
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
              setPersons([]);
              return;
            }
          } else {
            console.error('❌ Estructura de datos no reconocida');
            showSnackbar('Error: Estructura de datos no reconocida del servidor', 'error');
            setPersons([]);
            return;
          }

          if (personsArray && Array.isArray(personsArray)) {
            setPersons(personsArray);
            setDebugInfo((prev) => ({ ...prev, personsLoaded: personsArray.length }));
            console.log('✅ Personas asignadas al estado correctamente');
            showSnackbar(`${personsArray.length} personas cargadas correctamente`, 'success');
          } else {
            console.error('❌ No se pudo obtener array válido de personas');
            setPersons([]);
            showSnackbar('Error: No se encontraron datos válidos de personas', 'error');
          }
        } else {
          console.error('❌ Result principal es false:', data.message);
          setPersons([]);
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

        setPersons([]);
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

      setPersons([]);
    }
  };

  // 🔍 Función de validación mejorada
  const validateForm = () => {
    const newErrors = {};

    if (!formData.person_id) {
      newErrors.person_id = 'Debe seleccionar una persona';
    }

    if (!formData.person_ci.trim()) {
      newErrors.person_ci = 'La cédula es requerida';
    } else if (formData.person_ci.length < 8) {
      newErrors.person_ci = 'La cédula debe tener al menos 8 caracteres';
    }

    if (dialogMode === 'create' && !formData.person_password.trim()) {
      newErrors.person_password = 'La contraseña es requerida para usuarios nuevos';
    } else if (formData.person_password && formData.person_password.length < 6) {
      newErrors.person_password = 'La contraseña debe tener al menos 6 caracteres';
    }

    if (formData.person_mail && !/\S+@\S+\.\S+/.test(formData.person_mail)) {
      newErrors.person_mail = 'El formato del email no es válido';
    }

    if (!formData.rol_id) {
      newErrors.rol_id = 'El rol es requerido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 💾 FUNCIÓN: Guardar usuario (crear/editar)
  const saveUser = async () => {
    console.log('🔍 === INICIO saveUser ===');
    console.log('🔍 Modo diálogo:', dialogMode);
    console.log('🔍 Datos del formulario:', formData);
    console.log('🔍 Usuario seleccionado:', selectedUser);

    if (!validateForm()) {
      console.log('❌ Validación del formulario falló');
      showSnackbar('Por favor, corrija los errores en el formulario', 'error');
      return;
    }

    setLoading(true);
    try {
      const headers = getRequestHeaders();
      if (!headers) {
        console.log('❌ No se pudieron obtener headers válidos');
        return;
      }

      console.log('🔍 Headers obtenidos:', headers);

      const url =
        dialogMode === 'create'
          ? 'http://127.0.0.1:5000/user/insert'
          : 'http://127.0.0.1:5000/user/update';

      const method = dialogMode === 'create' ? 'POST' : 'PATCH';

      // 🔧 FORMATO CORREGIDO según el análisis del backend
      let requestData;

      if (dialogMode === 'create') {
        requestData = {
          person_ci: formData.person_ci.trim(),
          person_mail: formData.person_mail.trim() || '',
          person_password: formData.person_password.trim(),
          rol_id: parseInt(formData.rol_id),
          person_id: parseInt(formData.person_id),
          id_career_period: parseInt(formData.id_career_period) || 1,
        };
      } else {
        // 🚨 PROBLEMA IDENTIFICADO: El backend actual solo acepta id_user
        // Según el esquema actual, solo se puede enviar id_user
        // Pero el servicio no hace nada con los otros campos
        requestData = {
          id_user: selectedUser.user_id,
          // 🚨 ESTOS CAMPOS NO SON PROCESADOS POR EL BACKEND ACTUAL:
          person_ci: formData.person_ci.trim(),
          person_mail: formData.person_mail.trim() || '',
          rol_id: parseInt(formData.rol_id),
          person_id: parseInt(formData.person_id),
        };

        // Solo incluir contraseña si se proporcionó
        if (formData.person_password && formData.person_password.trim()) {
          requestData.person_password = formData.person_password.trim();
        }
      }

      console.log('🔍 URL:', url);
      console.log('🔍 Método:', method);
      console.log('🔍 Datos a enviar:', JSON.stringify(requestData, null, 2));

      const response = await fetch(url, {
        method: method,
        headers: headers,
        body: JSON.stringify(requestData),
      });

      console.log('📡 Status de respuesta:', response.status);
      console.log('📡 Headers de respuesta:', response.headers);

      // 🔍 DEBUGGING MEJORADO: Leer respuesta como texto primero
      const responseText = await response.text();
      console.log('📡 Respuesta como texto:', responseText);

      let data;
      try {
        data = JSON.parse(responseText);
        console.log('📡 Respuesta parseada:', data);
      } catch (parseError) {
        console.error('❌ Error parseando JSON:', parseError);
        console.error('❌ Respuesta que causó el error:', responseText);
        showSnackbar('Error: Respuesta inválida del servidor', 'error');
        return;
      }

      // 🔍 ANÁLISIS DETALLADO DE LA RESPUESTA
      console.log('🔍 Análisis de respuesta:');
      console.log('  - response.ok:', response.ok);
      console.log('  - data.result:', data.result);
      console.log('  - data.message:', data.message);
      console.log('  - data.data:', data.data);

      if (response.ok && data.result) {
        console.log('✅ Operación exitosa');
        showSnackbar(
          dialogMode === 'create'
            ? '✅ Usuario creado correctamente'
            : '✅ Usuario actualizado correctamente',
          'success',
        );
        setOpenDialog(false);
        await loadUsers(); // Recargar lista
        resetForm();
      } else {
        const errorMessage = data.message || 'Error desconocido del servidor';
        console.error('❌ Error del servidor:', errorMessage);
        console.error('❌ Respuesta completa del error:', data);

        // 🚨 MOSTRAR ERROR ESPECÍFICO SI ES PROBLEMA DE ESQUEMA
        if (errorMessage.includes('Error al Validar el Request')) {
          showSnackbar(
            `❌ Error de validación: ${errorMessage}. Verifique que el backend esté actualizado.`,
            'error',
          );
        } else {
          showSnackbar(`❌ Error al guardar usuario: ${errorMessage}`, 'error');
        }
      }
    } catch (error) {
      console.error('❌ Error completo en saveUser:', error);
      console.error('❌ Stack trace:', error.stack);
      showSnackbar(`❌ Error de conexión: ${error.message}`, 'error');
    } finally {
      console.log('🔄 Finalizando saveUser, loading = false');
      setLoading(false);
    }
  };

  // 🆕 FUNCIÓN ADICIONAL: Probar actualización simple
  const testSimpleUpdate = async (userId) => {
    console.log('🧪 === PRUEBA DE ACTUALIZACIÓN SIMPLE ===');

    try {
      const headers = getRequestHeaders();
      if (!headers) return;

      // Solo enviar lo mínimo requerido según el esquema actual
      const requestData = {
        id_user: userId,
      };

      console.log('🧪 Datos de prueba:', requestData);

      const response = await fetch('http://127.0.0.1:5000/user/update', {
        method: 'PATCH',
        headers: headers,
        body: JSON.stringify(requestData),
      });

      const responseText = await response.text();
      console.log('🧪 Respuesta de prueba (texto):', responseText);

      const data = JSON.parse(responseText);
      console.log('🧪 Respuesta de prueba (JSON):', data);

      if (data.result) {
        console.log('✅ La actualización básica funciona');
        showSnackbar('✅ Prueba básica exitosa', 'success');
      } else {
        console.log('❌ Error en prueba básica:', data.message);
        showSnackbar(`❌ Error en prueba: ${data.message}`, 'error');
      }
    } catch (error) {
      console.error('🧪 Error en prueba:', error);
      showSnackbar(`❌ Error en prueba: ${error.message}`, 'error');
    }
  };

  // 🗑️ FUNCIÓN: Abrir confirmación de eliminación
  const openDeleteConfirmation = (user) => {
    setDeleteDialog({
      open: true,
      user: user,
      loading: false,
    });
  };

  // 🗑️ FUNCIÓN: Eliminar usuario
  const confirmDeleteUser = async () => {
    if (!deleteDialog.user) return;

    console.log('🗑️ Iniciando eliminación de usuario:', deleteDialog.user.user_id);

    setDeleteDialog((prev) => ({ ...prev, loading: true }));

    try {
      const headers = getRequestHeaders();
      if (!headers) {
        setDeleteDialog((prev) => ({ ...prev, loading: false }));
        return;
      }

      // 🔧 FORMATO CORREGIDO según swagger (usa del_id no user_id)
      const requestData = {
        del_id: deleteDialog.user.user_id, // ✅ Correcto según swagger
      };

      console.log('🔍 Datos para eliminación:', requestData);

      const response = await fetch('http://127.0.0.1:5000/user/delete', {
        method: 'PATCH', // ✅ Correcto según swagger
        headers: headers,
        body: JSON.stringify(requestData),
      });

      console.log('📡 Delete response status:', response.status);

      const data = await response.json();
      console.log('📡 Delete response data:', data);

      if (response.ok && data.result) {
        showSnackbar('✅ Usuario eliminado correctamente', 'success');
        setDeleteDialog({ open: false, user: null, loading: false });
        await loadUsers(); // Recargar lista
      } else {
        const errorMessage = data.message || 'Error desconocido del servidor';
        console.error('❌ Error del servidor en delete:', errorMessage);
        showSnackbar(`❌ Error al eliminar usuario: ${errorMessage}`, 'error');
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
    setDeleteDialog({ open: false, user: null, loading: false });
  };

  // 🔄 Funciones de manejo de diálogos
  const openCreateDialog = () => {
    setDialogMode('create');
    resetForm();
    setErrors({});
    setOpenDialog(true);
  };

  const openViewDialog = (user) => {
    setDialogMode('view');
    setSelectedUser(user);
    setFormData({
      person_ci: user.user_login_id || '',
      person_mail: user.user_mail || '',
      person_password: '••••••••',
      rol_id: user.user_rol_id || '',
      person_id: user.user_person_id || '',
      id_career_period: 1,
    });
    setErrors({});
    setOpenDialog(true);
  };

  // 🆕 FUNCIÓN NUEVA: Abrir diálogo para editar usuario
  const openEditDialog = (user) => {
    console.log('🔧 === ABRIENDO EDICIÓN ===');
    console.log('🔧 Usuario original:', user);
    console.log('🔧 Campos disponibles:', Object.keys(user));
    console.log('🔧 user_id:', user.user_id);
    console.log('🔧 user_login_id:', user.user_login_id);
    console.log('🔧 user_mail:', user.user_mail);
    console.log('🔧 user_rol_id:', user.user_rol_id);
    console.log('🔧 user_person_id:', user.user_person_id);

    setDialogMode('edit');
    setSelectedUser(user);

    const formDataToSet = {
      person_ci: user.user_login_id || '',
      person_mail: user.user_mail || '',
      person_password: '', // Vacío por defecto en edición
      rol_id: user.user_rol_id || '',
      person_id: user.user_person_id || '',
      id_career_period: 1,
    };

    console.log('🔧 Datos del formulario a establecer:', formDataToSet);

    setFormData(formDataToSet);
    setErrors({});
    setOpenDialog(true);

    // 🧪 BOTÓN DE PRUEBA EN DESARROLLO
    if (process.env.NODE_ENV === 'development') {
      console.log('🧪 En modo desarrollo, disponible testSimpleUpdate()');
      // Puedes llamar testSimpleUpdate(user.user_id) desde la consola
    }
  };

  // 🔄 Limpiar formulario
  const resetForm = () => {
    setFormData({
      person_ci: '',
      person_mail: '',
      person_password: '',
      rol_id: '',
      person_id: '',
      id_career_period: 1,
    });
    setSelectedUser(null);
    setErrors({});
  };

  // 📨 Función para mostrar mensajes
  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  // 🔍 Filtrar usuarios según término de búsqueda
  const filteredUsers = users.filter(
    (user) =>
      user.user_login_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.user_mail?.toLowerCase().includes(searchTerm.toLowerCase()),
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

  // 🎨 Función para obtener nombre del rol
  const getRoleName = (rolId) => {
    const role = roles.find((r) => r.rol_id === rolId);
    return role ? role.rol_name : 'Sin rol';
  };

  // 🔍 Función para verificar si el formulario es válido
  const isFormValid = () => {
    return (
      formData.person_ci.trim() &&
      formData.person_id &&
      formData.rol_id &&
      (dialogMode !== 'create' || formData.person_password.trim())
    );
  };

  return (
    <PageContainer
      title="Gestión de Usuarios"
      description="Administración de usuarios del sistema CERAGEN"
    >
      {/* 🍞 Breadcrumb */}
      <Breadcrumb title="Gestión de Usuarios" items={BCrumb} />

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
              <br />• Usuarios cargados: {debugInfo.usersLoaded}
              <br />• Roles cargados: {debugInfo.rolesLoaded}
              <br />• Personas cargadas: {debugInfo.personsLoaded}
              <br />• Última carga: {debugInfo.lastLoad || 'Nunca'}
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Button size="small" onClick={loadInitialData} startIcon={<IconRefresh />}>
                Recargar Todo
              </Button>
              <Button size="small" onClick={loadPersons} sx={{ ml: 1 }} startIcon={<IconUsers />}>
                Solo Personas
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
                Gestión de Usuarios
              </Typography>
              <Typography variant="subtitle1" color="textSecondary">
                Administra los usuarios del sistema de Centro Médico CERAGEN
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
                disabled={loading || persons.length === 0}
              >
                Nuevo Usuario
              </Button>
            </Stack>
          </Stack>
        </Box>

        {/* 🚨 Alert si no hay personas */}
        {persons.length === 0 && !loading && (
          <Alert
            severity="warning"
            sx={{ mb: 3 }}
            action={
              <Button
                color="inherit"
                size="small"
                onClick={loadPersons}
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
              Sin personas registradas no es posible crear usuarios. Verifique que el backend esté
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
            placeholder="Buscar por nombre de usuario o email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: <IconSearch size={20} style={{ marginRight: 8 }} />,
            }}
            variant="outlined"
          />
        </Box>

        {/* 📊 Tabla de usuarios */}
        <Paper variant="outlined">
          <TableContainer>
            <Table aria-label="tabla de usuarios" sx={{ whiteSpace: 'nowrap' }}>
              <TableHead>
                <TableRow>
                  <TableCell>
                    <Typography variant="h6">Usuario</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="h6">Email</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="h6">Rol</Typography>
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
                        Cargando usuarios...
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="textSecondary">
                        {searchTerm
                          ? 'No se encontraron usuarios que coincidan con la búsqueda'
                          : 'No hay usuarios registrados'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user, index) => (
                    <TableRow key={`${user.user_id}-${index}`}>
                      <TableCell>
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Avatar
                            sx={{
                              bgcolor: (theme) => theme.palette.primary.main,
                              width: 35,
                              height: 35,
                            }}
                          >
                            {user.user_login_id?.charAt(0).toUpperCase() || 'U'}
                          </Avatar>
                          <Box>
                            <Typography variant="h6" fontWeight="600">
                              {user.user_login_id || 'Sin nombre'}
                            </Typography>
                            <Typography color="textSecondary" variant="caption">
                              ID: {user.user_id}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2">{user.user_mail || 'Sin email'}</Typography>
                      </TableCell>

                      <TableCell>
                        <Chip
                          icon={<IconShield size={16} />}
                          label={getRoleName(user.user_rol_id) || 'Usuario'}
                          variant="outlined"
                          size="small"
                        />
                      </TableCell>

                      <TableCell>{getStatusChip(user.user_state !== false)}</TableCell>

                      {/* 🔧 SECCIÓN CORREGIDA: Botones de acción CON botón de editar */}
                      <TableCell align="center">
                        <Stack direction="row" spacing={1} justifyContent="center">
                          {/* Botón Ver */}
                          <Tooltip title="Ver detalles">
                            <IconButton
                              size="small"
                              onClick={() => openViewDialog(user)}
                              color="info"
                            >
                              <IconEye />
                            </IconButton>
                          </Tooltip>

                          {/* 🆕 BOTÓN EDITAR - AGREGADO */}
                          <Tooltip title="Editar usuario">
                            <IconButton
                              size="small"
                              onClick={() => openEditDialog(user)}
                              color="primary"
                              disabled={loading}
                            >
                              <IconEdit />
                            </IconButton>
                          </Tooltip>

                          {/* Botón Eliminar */}
                          <Tooltip title="Eliminar usuario">
                            <IconButton
                              size="small"
                              onClick={() => openDeleteConfirmation(user)}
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
                  {users.filter((u) => u.user_state !== false).length}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Usuarios Activos
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="h4" color="success.main">
                  {roles.length}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Roles Disponibles
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="h4" color="secondary.main">
                  {persons.length}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Personas Registradas
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Box>
      </Paper>

      {/* 📝 Diálogo para crear/editar/ver usuario */}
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
                ? 'Crear Nuevo Usuario'
                : dialogMode === 'edit'
                ? 'Editar Usuario'
                : 'Ver Usuario'}
            </Typography>
          </Stack>

          {dialogMode === 'edit' && selectedUser && (
            <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
              Editando usuario: {selectedUser.user_login_id} (ID: {selectedUser.user_id})
            </Typography>
          )}
        </DialogTitle>

        <DialogContent>
          {/* 🚨 Alert si no hay personas en el diálogo */}
          {persons.length === 0 && (
            <Alert severity="error" sx={{ mb: 2 }}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <IconAlertTriangle size={20} />
                <Box>
                  <Typography variant="body2" fontWeight="600">
                    No hay personas disponibles
                  </Typography>
                  <Typography variant="caption">
                    No es posible crear usuarios sin personas registradas. Contacte al administrador
                    del sistema.
                  </Typography>
                </Box>
              </Stack>
            </Alert>
          )}

          <Grid container spacing={3} sx={{ mt: 1 }}>
            {/* ✅ CAMPO: Selección de Persona */}
            <Grid item xs={12}>
              <FormControl fullWidth error={!!errors.person_id}>
                <InputLabel>Persona *</InputLabel>
                <Select
                  value={formData.person_id}
                  onChange={(e) => {
                    const selectedPerson = persons.find((p) => p.per_id === e.target.value);
                    console.log('🔍 Persona seleccionada:', selectedPerson);
                    setFormData({
                      ...formData,
                      person_id: e.target.value,
                      // Auto-llenar campos desde la persona seleccionada
                      person_ci: selectedPerson?.per_identification || formData.person_ci,
                      person_mail: selectedPerson?.per_mail || formData.person_mail,
                    });
                    // Limpiar error si existía
                    if (errors.person_id) {
                      setErrors({ ...errors, person_id: '' });
                    }
                  }}
                  disabled={dialogMode === 'view' || persons.length === 0}
                  label="Persona"
                >
                  <MenuItem value="">
                    <em>
                      {persons.length === 0
                        ? 'No hay personas disponibles'
                        : `Seleccionar persona (${persons.length} disponibles)`}
                    </em>
                  </MenuItem>
                  {persons.map((person) => (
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
                {errors.person_id && (
                  <Typography variant="caption" color="error" sx={{ mt: 1 }}>
                    {errors.person_id}
                  </Typography>
                )}
              </FormControl>
            </Grid>

            {/* ✅ CAMPO: Cédula (Usuario) */}
            <Grid item xs={12}>
              <CustomFormLabel htmlFor="person_ci">Cédula (Usuario) *</CustomFormLabel>
              <CustomTextField
                id="person_ci"
                fullWidth
                value={formData.person_ci}
                onChange={(e) => {
                  setFormData({ ...formData, person_ci: e.target.value });
                  // Limpiar error si existía
                  if (errors.person_ci) {
                    setErrors({ ...errors, person_ci: '' });
                  }
                }}
                disabled={dialogMode === 'view'}
                placeholder="Se llena automáticamente al seleccionar persona"
                variant="outlined"
                error={!!errors.person_ci}
                helperText={errors.person_ci || 'Se usa como nombre de usuario para login'}
              />
            </Grid>

            {/* ✅ CAMPO: Email */}
            <Grid item xs={12}>
              <CustomFormLabel htmlFor="person_mail">Email</CustomFormLabel>
              <CustomTextField
                id="person_mail"
                type="email"
                fullWidth
                value={formData.person_mail}
                onChange={(e) => {
                  setFormData({ ...formData, person_mail: e.target.value });
                  // Limpiar error si existía
                  if (errors.person_mail) {
                    setErrors({ ...errors, person_mail: '' });
                  }
                }}
                disabled={dialogMode === 'view'}
                placeholder="Se llena automáticamente al seleccionar persona"
                variant="outlined"
                error={!!errors.person_mail}
                helperText={errors.person_mail}
              />
            </Grid>

            {/* ✅ CAMPO: Contraseña (solo en crear/editar) */}
            {(dialogMode === 'create' || dialogMode === 'edit') && (
              <Grid item xs={12}>
                <CustomFormLabel htmlFor="person_password">
                  {dialogMode === 'create' ? 'Contraseña *' : 'Nueva Contraseña (opcional)'}
                </CustomFormLabel>
                <CustomTextField
                  id="person_password"
                  type="password"
                  fullWidth
                  value={formData.person_password}
                  onChange={(e) => {
                    setFormData({ ...formData, person_password: e.target.value });
                    // Limpiar error si existía
                    if (errors.person_password) {
                      setErrors({ ...errors, person_password: '' });
                    }
                  }}
                  placeholder={
                    dialogMode === 'create'
                      ? 'Ingrese la contraseña'
                      : 'Dejar vacío para mantener la actual'
                  }
                  variant="outlined"
                  error={!!errors.person_password}
                  helperText={
                    errors.person_password ||
                    (dialogMode === 'edit'
                      ? 'Solo llenar si desea cambiar la contraseña'
                      : 'Mínimo 6 caracteres')
                  }
                />
              </Grid>
            )}

            {/* ✅ CAMPO: Rol */}
            <Grid item xs={12}>
              <FormControl fullWidth error={!!errors.rol_id}>
                <InputLabel>Rol *</InputLabel>
                <Select
                  value={formData.rol_id}
                  onChange={(e) => {
                    setFormData({ ...formData, rol_id: e.target.value });
                    // Limpiar error si existía
                    if (errors.rol_id) {
                      setErrors({ ...errors, rol_id: '' });
                    }
                  }}
                  disabled={dialogMode === 'view'}
                  label="Rol"
                >
                  <MenuItem value="">
                    <em>Seleccionar rol</em>
                  </MenuItem>
                  {roles.map((role) => (
                    <MenuItem key={role.rol_id} value={role.rol_id}>
                      <Box>
                        <Typography variant="body2" fontWeight="600">
                          {role.rol_name}
                        </Typography>
                        {role.rol_description && (
                          <Typography variant="caption" color="textSecondary">
                            {role.rol_description}
                          </Typography>
                        )}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
                {errors.rol_id && (
                  <Typography variant="caption" color="error" sx={{ mt: 1 }}>
                    {errors.rol_id}
                  </Typography>
                )}
              </FormControl>
            </Grid>
          </Grid>

          {/* 📊 Información adicional en modo edición */}
          {dialogMode === 'edit' && selectedUser && (
            <Alert severity="info" sx={{ mt: 3 }}>
              <Typography variant="body2">
                <strong>Información del usuario:</strong>
                <br />• ID: {selectedUser.user_id}
                <br />• Fecha creación: {selectedUser.user_date_created || 'No disponible'}
                <br />• Estado: {selectedUser.user_state !== false ? 'Activo' : 'Inactivo'}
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
              onClick={saveUser}
              disabled={loading || !isFormValid() || persons.length === 0}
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
                ? 'Crear Usuario'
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
            {deleteDialog.user && (
              <>
                ¿Está seguro de que desea eliminar el usuario{' '}
                <strong>{deleteDialog.user.user_login_id}</strong>?
                <br />
                <br />
                <Alert severity="warning" sx={{ mt: 2 }}>
                  <Typography variant="body2">
                    <strong>⚠️ Advertencia:</strong>
                    <br />
                    Esta acción marcará al usuario como inactivo. El usuario no podrá iniciar
                    sesión, pero sus datos se conservarán en el sistema.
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
            onClick={confirmDeleteUser}
            disabled={deleteDialog.loading}
            startIcon={deleteDialog.loading ? <CircularProgress size={16} /> : <IconTrash />}
          >
            {deleteDialog.loading ? 'Eliminando...' : 'Eliminar Usuario'}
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

export default UserManagement;
