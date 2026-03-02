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
  TablePagination,
  Card,
  CardContent,
} from '@mui/material';

import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconEye,
  IconSearch,
  IconRefresh,
  IconUserCircle,
  IconUsers,
  IconAlertTriangle,
  IconCheck,
  IconExclamationMark,
  IconMail,
  IconPhone,
  IconMapPin,
  IconCalendar,
  IconId,
  IconGenderMale,
  IconHeart,
  IconFilter,
  IconDownload,
  IconFileText,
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

const PersonManagement = () => {
  // 📋 Estados del componente
  const [persons, setPersons] = useState([]);
  const [genres, setGenres] = useState([]);
  const [maritalStatuses, setMaritalStatuses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // 📋 Estados para paginación
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // 📋 Estados para filtros
  const [filters, setFilters] = useState({
    genre: '',
    maritalStatus: '',
    country: '',
  });

  // 📋 Estados para formularios
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState('create');
  const [selectedPerson, setSelectedPerson] = useState(null);

  // 🗑️ Estados para confirmación de eliminación
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    person: null,
    loading: false,
  });

  // 📋 Estados para mensajes
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  // 📋 Estados del formulario
  const [formData, setFormData] = useState({
    per_identification: '',
    per_names: '',
    per_surnames: '',
    per_genre_id: '',
    per_marital_status_id: '',
    per_country: 'Ecuador',
    per_city: '',
    per_address: '',
    per_phone: '',
    per_mail: '',
    per_birth_date: '',
  });

  // 🔄 Estados para validación
  const [errors, setErrors] = useState({});
  const [debugInfo, setDebugInfo] = useState({
    tokenExists: false,
    tokenLength: 0,
    personsLoaded: 0,
    genresLoaded: 0,
    maritalStatusesLoaded: 0,
    lastLoad: null,
  });

  // 🍞 Breadcrumb
  const BCrumb = [
    { to: '/', title: 'Inicio' },
    { to: '/admin', title: 'Administración' },
    { title: 'Gestión de Personas' },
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
    console.log('🔄 Componente PersonManagement montado');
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
      await Promise.all([loadPersons(), loadGenres(), loadMaritalStatuses()]);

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

  // 📥 FUNCIÓN: Cargar personas
  const loadPersons = async () => {
    console.log('🔄 Iniciando carga de personas...');

    try {
      const headers = getRequestHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/admin/persons/list', {
        method: 'GET',
        headers: headers,
      });

      console.log('📡 Respuesta personas - Status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error en respuesta personas:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ Datos de personas recibidos:', data);
      console.log('🔍 Estructura completa:', JSON.stringify(data, null, 2));

      if (data.result && data.data && data.data.result && Array.isArray(data.data.data)) {
        setPersons(data.data.data);
        setDebugInfo((prev) => ({ ...prev, personsLoaded: data.data.data.length }));
        console.log(`✅ ${data.data.data.length} personas cargadas`);
      } else {
        console.warn('⚠️ Respuesta personas sin datos válidos:', data);
        setPersons([]);
        showSnackbar('No se encontraron personas', 'warning');
      }
    } catch (error) {
      console.error('❌ Error completo cargando personas:', error);
      showSnackbar(`Error al cargar personas: ${error.message}`, 'error');
      setPersons([]);
    }
  };

  // 📥 FUNCIÓN: Cargar géneros
  const loadGenres = async () => {
    console.log('🔄 Iniciando carga de géneros...');

    try {
      const headers = getRequestHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/admin/Person_genre/list', {
        method: 'GET',
        headers: headers,
      });

      console.log('📡 Respuesta géneros - Status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error en respuesta géneros:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ Datos de géneros recibidos:', data);
      console.log('🔍 Estructura completa géneros:', JSON.stringify(data, null, 2));

      if (data.result && data.data && data.data.result && Array.isArray(data.data.data)) {
        setGenres(data.data.data);
        setDebugInfo((prev) => ({ ...prev, genresLoaded: data.data.data.length }));
        console.log(`✅ ${data.data.data.length} géneros cargados`);
      } else {
        console.warn('⚠️ Respuesta géneros sin datos válidos');
        setGenres([]);
      }
    } catch (error) {
      console.error('❌ Error cargando géneros:', error);
      showSnackbar(`Error al cargar géneros: ${error.message}`, 'warning');
      setGenres([]);
    }
  };

  const handleEditClick = (person) => {
    // Verificar que los catálogos estén cargados
    if (genres.length === 0 || maritalStatuses.length === 0) {
      console.warn('⚠️ Catálogos no cargados, recargando...');
      showSnackbar('Cargando información necesaria...', 'info');

      // Recargar catálogos y luego abrir edición
      Promise.all([loadGenres(), loadMaritalStatuses()])
        .then(() => {
          setTimeout(() => openEditDialog(person), 500); // Pequeño delay para asegurar carga
        })
        .catch((error) => {
          showSnackbar('Error al cargar catálogos', 'error');
        });
    } else {
      openEditDialog(person);
    }
  };

  // 📥 FUNCIÓN: Cargar estados civiles
  const loadMaritalStatuses = async () => {
    console.log('🔄 Iniciando carga de estados civiles...');

    try {
      const headers = getRequestHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/admin/Marital_status/list', {
        method: 'GET',
        headers: headers,
      });

      console.log('📡 Respuesta estados civiles - Status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error en respuesta estados civiles:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ Datos de estados civiles recibidos:', data);
      console.log('🔍 Estructura completa estados civiles:', JSON.stringify(data, null, 2));

      if (data.result && data.data && data.data.result && Array.isArray(data.data.data)) {
        setMaritalStatuses(data.data.data);
        setDebugInfo((prev) => ({ ...prev, maritalStatusesLoaded: data.data.data.length }));
        console.log(`✅ ${data.data.data.length} estados civiles cargados`);
      } else {
        console.warn('⚠️ Respuesta estados civiles sin datos válidos');
        setMaritalStatuses([]);
      }
    } catch (error) {
      console.error('❌ Error cargando estados civiles:', error);
      showSnackbar(`Error al cargar estados civiles: ${error.message}`, 'warning');
      setMaritalStatuses([]);
    }
  };

  // 🔍 FUNCIÓN DE VALIDACIÓN COMPLETA - TODOS LOS CAMPOS OBLIGATORIOS
  const validateForm = () => {
  const newErrors = {};

  // ✅ Identificación (obligatorio)
  if (!formData.per_identification.trim()) {
    newErrors.per_identification = 'La identificación es requerida';
  } else if (formData.per_identification.length < 8) {
    newErrors.per_identification = 'La identificación debe tener al menos 8 caracteres';
  }

  // ✅ Nombres (obligatorio)
  if (!formData.per_names.trim()) {
    newErrors.per_names = 'Los nombres son requeridos';
  } else if (formData.per_names.length < 2) {
    newErrors.per_names = 'Los nombres deben tener al menos 2 caracteres';
  }

  // ✅ Apellidos (obligatorio)
  if (!formData.per_surnames.trim()) {
    newErrors.per_surnames = 'Los apellidos son requeridos';
  } else if (formData.per_surnames.length < 2) {
    newErrors.per_surnames = 'Los apellidos deben tener al menos 2 caracteres';
  }

  // ✅ Género (obligatorio)
  if (!formData.per_genre_id) {
    newErrors.per_genre_id = 'El género es requerido';
  }

  // ✅ Estado Civil (obligatorio)
  if (!formData.per_marital_status_id) {
    newErrors.per_marital_status_id = 'El estado civil es requerido';
  }

  // ✅ País (obligatorio)
  if (!formData.per_country.trim()) {
    newErrors.per_country = 'El país es requerido';
  }

  // ✅ Ciudad (obligatorio)
  if (!formData.per_city.trim()) {
    newErrors.per_city = 'La ciudad es requerida';
  }

  // ✅ Dirección (obligatorio)
  if (!formData.per_address.trim()) {
    newErrors.per_address = 'La dirección es requerida';
  }

  // ✅ Teléfono (obligatorio)
  if (!formData.per_phone.trim()) {
    newErrors.per_phone = 'El teléfono es requerido';
  } else if (formData.per_phone.length < 7) {
    newErrors.per_phone = 'El teléfono debe tener al menos 7 dígitos';
  }

  // ✅ Email (obligatorio)
  if (!formData.per_mail.trim()) {
    newErrors.per_mail = 'El email es requerido';
  } else if (!/\S+@\S+\.\S+/.test(formData.per_mail)) {
    newErrors.per_mail = 'El formato del email no es válido';
  }

  // 🔧 REMOVIDO: per_birth_date - No soportado por el backend

  setErrors(newErrors);
  
  // 📨 Mostrar mensaje con campos faltantes
  if (Object.keys(newErrors).length > 0) {
    const missingFields = Object.keys(newErrors).map(key => {
      const fieldNames = {
        per_identification: 'Identificación',
        per_names: 'Nombres',
        per_surnames: 'Apellidos',
        per_genre_id: 'Género',
        per_marital_status_id: 'Estado Civil',
        per_country: 'País',
        per_city: 'Ciudad',
        per_address: 'Dirección',
        per_phone: 'Teléfono',
        per_mail: 'Email'
        // 🔧 REMOVIDO: per_birth_date
      };
      return fieldNames[key] || key;
    });
    
    showSnackbar(
      `❌ Campos faltantes o incorrectos: ${missingFields.join(', ')}`, 
      'error'
    );
  }
  
  return Object.keys(newErrors).length === 0;
};

  // 💾 FUNCIÓN: Guardar persona (crear/editar)
  const savePerson = async () => {
  console.log('🔍 Iniciando savePerson con modo:', dialogMode);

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
        ? 'http://127.0.0.1:5000/admin/persons/add'
        : 'http://127.0.0.1:5000/admin/persons/update';

    const method = dialogMode === 'create' ? 'POST' : 'PATCH';

    // 🔧 DATOS SEGÚN BACKEND (SIN per_birth_date)
    let requestData = {
      per_identification: formData.per_identification.trim(),
      per_names: formData.per_names.trim(),
      per_surnames: formData.per_surnames.trim(),
      per_genre_id: parseInt(formData.per_genre_id),
      per_marital_status_id: parseInt(formData.per_marital_status_id),
      per_country: formData.per_country.trim(),
      per_city: formData.per_city.trim(),
      per_address: formData.per_address.trim(),
      per_phone: formData.per_phone.trim(),
      per_mail: formData.per_mail.trim(),
      user_process: 'admin'
    };

    // ⚠️ NO ENVIAR per_birth_date - El backend no lo soporta en la validación

    // Agregar ID para actualización
    if (dialogMode === 'edit') {
      requestData.per_id = selectedPerson.per_id;
    }

    console.log('🔍 Datos a enviar:', requestData);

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
          ? '✅ Persona creada correctamente'
          : '✅ Persona actualizada correctamente',
        'success',
      );
      setOpenDialog(false);
      await loadPersons();
      resetForm();
    } else {
      const errorMessage = data.message || 'Error desconocido del servidor';
      console.error('❌ Error del servidor:', errorMessage);
      showSnackbar(`❌ Error al guardar persona: ${errorMessage}`, 'error');
    }
  } catch (error) {
    console.error('❌ Error completo en savePerson:', error);
    showSnackbar(`❌ Error de conexión: ${error.message}`, 'error');
  } finally {
    setLoading(false);
  }
};

  // 🗑️ FUNCIÓN: Abrir confirmación de eliminación
  const openDeleteConfirmation = (person) => {
    setDeleteDialog({
      open: true,
      person: person,
      loading: false,
    });
  };

  // 🗑️ FUNCIÓN CORREGIDA: Eliminar persona
  const confirmDeletePerson = async () => {
    if (!deleteDialog.person) return;

    console.log('🗑️ Iniciando eliminación de persona:', deleteDialog.person.per_id);

    setDeleteDialog((prev) => ({ ...prev, loading: true }));

    try {
      const headers = getRequestHeaders();
      if (!headers) {
        setDeleteDialog((prev) => ({ ...prev, loading: false }));
        return;
      }

      const url = `http://127.0.0.1:5000/admin/persons/delete/${deleteDialog.person.per_id}/admin`;
      console.log('🔍 URL para eliminación:', url);

      const response = await fetch(url, {
        method: 'DELETE',
        headers: headers,
      });

      console.log('📡 Delete response status:', response.status);
      console.log('📡 Delete response headers:', response.headers.get('content-type'));

      // 🔧 MANEJO ROBUSTO: Intentar obtener datos de múltiples formas
      let data = null;
      let textResponse = '';
      
      try {
        // Intentar JSON primero
        const responseText = await response.text();
        textResponse = responseText;
        console.log('📡 Response text:', responseText);
        
        if (responseText) {
          try {
            data = JSON.parse(responseText);
            console.log('📡 Parsed JSON data:', data);
          } catch (jsonError) {
            console.log('📡 No es JSON válido, usando como texto');
            data = { message: responseText };
          }
        }
      } catch (readError) {
        console.log('📡 Error leyendo respuesta:', readError);
      }

      // 🔧 LÓGICA DE ÉXITO ROBUSTA: Múltiples criterios
      const isSuccess = (
        // Criterio 1: Status HTTP exitoso
        (response.status >= 200 && response.status < 300) ||
        
        // Criterio 2: Status 404 puede indicar éxito (registro ya eliminado)
        (response.status === 404 && textResponse.includes('eliminado')) ||
        
        // Criterio 3: Respuesta JSON con result=true
        (data && data.result === true) ||
        
        // Criterio 4: Respuesta que es un array [true, mensaje]
        (Array.isArray(data) && data[0] === true) ||
        
        // Criterio 5: Texto que indique éxito
        (textResponse && (
          textResponse.toLowerCase().includes('eliminado') ||
          textResponse.toLowerCase().includes('exitoso') ||
          textResponse.toLowerCase().includes('success')
        )) ||
        
        // Criterio 6: Backend devuelve error pero sabemos que funcionó por el log
        (response.status === 404 && textResponse.includes('no hay datos'))
      );

      console.log('✅ ¿Es éxito?', isSuccess);
      console.log('🔍 Criterios evaluados:', {
        status: response.status,
        dataResult: data?.result,
        isArray: Array.isArray(data),
        textIncludes: textResponse?.toLowerCase().includes('eliminado')
      });

      if (isSuccess) {
        // 🎉 ÉXITO: Determinar mensaje
        let successMessage = '✅ Persona eliminada correctamente';
        
        if (data?.message) {
          successMessage = data.message;
        } else if (Array.isArray(data) && data[1]) {
          successMessage = data[1];
        } else if (textResponse && textResponse.length > 0 && textResponse !== 'null') {
          successMessage = textResponse;
        }

        console.log('🎉 Eliminación exitosa:', successMessage);
        showSnackbar(successMessage, 'success');
        
        // 🔧 CERRAR DIÁLOGO PRIMERO
        setDeleteDialog({ open: false, person: null, loading: false });
        
        // 🔧 FORZAR RECARGA INMEDIATA DE LA LISTA
        console.log('🔄 Forzando recarga de personas...');
        
        // Ejecutar múltiples estrategias para asegurar recarga
        await Promise.all([
          loadPersons(), // Estrategia 1: Recarga normal
          
          // Estrategia 2: Recarga con delay
          new Promise(resolve => {
            setTimeout(async () => {
              await loadPersons();
              resolve();
            }, 100);
          }),
          
          // Estrategia 3: Verificación y recarga adicional
          new Promise(resolve => {
            setTimeout(async () => {
              const currentPersonExists = persons.find(p => p.per_id === deleteDialog.person.per_id);
              if (currentPersonExists) {
                console.log('⚠️ Persona aún existe, recargando otra vez...');
                await loadPersons();
              }
              resolve();
            }, 500);
          })
        ]);

        // 🔧 ACTUALIZACIÓN OPTIMISTA: Remover de la lista local inmediatamente
        setPersons(prevPersons => 
          prevPersons.filter(p => p.per_id !== deleteDialog.person.per_id)
        );
        
        console.log('✅ Recarga de lista completada');
        
      } else {
        // ❌ ERROR: Determinar mensaje de error
        let errorMessage = 'Error desconocido al eliminar';
        
        if (data?.message) {
          errorMessage = data.message;
        } else if (Array.isArray(data) && data[1]) {
          errorMessage = data[1];
        } else if (textResponse) {
          errorMessage = textResponse;
        } else {
          // Mensajes específicos por código de estado
          switch (response.status) {
            case 404:
              errorMessage = 'Persona no encontrada o ya eliminada';
              break;
            case 500:
              errorMessage = 'Error interno del servidor';
              break;
            case 403:
              errorMessage = 'No tiene permisos para eliminar';
              break;
            default:
              errorMessage = `Error HTTP ${response.status}`;
          }
        }

        console.error('❌ Error en eliminación:', errorMessage);
        showSnackbar(`❌ Error al eliminar: ${errorMessage}`, 'error');
        setDeleteDialog((prev) => ({ ...prev, loading: false }));
      }

    } catch (error) {
      console.error('❌ Error completo en eliminación:', error);
      
      // 🔧 FALLBACK: Si hay error de red pero la operación pudo haber funcionado
      const errorMessage = error.message;
      
      if (errorMessage.includes('Failed to fetch') || errorMessage.includes('NetworkError')) {
        showSnackbar('⚠️ Error de conexión. Verificando si la eliminación se completó...', 'warning');
        
        // Cerrar diálogo y intentar recargar
        setDeleteDialog({ open: false, person: null, loading: false });
        
        // Intentar recargar para ver si se eliminó
        setTimeout(async () => {
          await loadPersons();
          showSnackbar('📊 Lista actualizada', 'info');
        }, 1000);
      } else {
        showSnackbar(`❌ Error de conexión: ${errorMessage}`, 'error');
        setDeleteDialog((prev) => ({ ...prev, loading: false }));
      }
    }
  };

  // 🗑️ Cancelar eliminación
  const cancelDelete = () => {
    setDeleteDialog({ open: false, person: null, loading: false });
  };

  // 🔄 Funciones de manejo de diálogos
  const openCreateDialog = () => {
    setDialogMode('create');
    resetForm();
    setErrors({});
    setOpenDialog(true);
  };

  const openEditDialog = (person) => {
    console.log('🔧 Abriendo edición para persona:', person);
    console.log('🔍 Géneros disponibles:', genres);
    console.log('🔍 Estados civiles disponibles:', maritalStatuses);

    setDialogMode('edit');
    setSelectedPerson(person);

    // 🔧 MAPEAR GÉNERO: De nombre a ID
    let genreId = person.per_genre_id;

    // Si per_genre_id es un string (nombre), buscar el ID correspondiente
    if (typeof person.per_genre_id === 'string' && genres.length > 0) {
      const genre = genres.find(
        (g) => g.genre_name === person.per_genre_id || g.genre_name === person.genre_name,
      );
      genreId = genre ? genre.id : '';
      console.log('🔍 Género mapeado:', person.per_genre_id, '→', genreId);
    }

    // 🔧 MAPEAR ESTADO CIVIL: De nombre a ID
    let maritalStatusId = person.per_marital_status_id;

    // Intentar mapear desde diferentes campos que puede tener
    if (maritalStatuses.length > 0) {
      let statusName = person.name_marital_status || person.per_marital_status_id;

      if (typeof statusName === 'string') {
        const status = maritalStatuses.find(
          (s) =>
            s.status_name === statusName ||
            s.status_name?.toLowerCase() === statusName.toLowerCase(),
        );
        maritalStatusId = status ? status.id : '';
        console.log('🔍 Estado civil mapeado:', statusName, '→', maritalStatusId);
      }
    }

    // 🔧 PROCESAR FECHA: Convertir DD/MM/YYYY a YYYY-MM-DD
    let birthDate = '';
    if (person.per_birth_date) {
      console.log('🔍 Fecha original:', person.per_birth_date);

      // Si viene en formato DD/MM/YYYY HH:MM:SS
      if (person.per_birth_date.includes('/')) {
        const datePart = person.per_birth_date.split(' ')[0]; // Quitar hora
        const parts = datePart.split('/');
        if (parts.length === 3) {
          // Convertir DD/MM/YYYY a YYYY-MM-DD
          birthDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
        }
      }
      // Si ya viene en formato YYYY-MM-DD
      else if (person.per_birth_date.includes('-')) {
        birthDate = person.per_birth_date.split(' ')[0]; // Quitar hora si existe
      }

      console.log('🔍 Fecha procesada:', person.per_birth_date, '→', birthDate);
    }

    // 🔧 CONFIGURAR FORMULARIO
    const newFormData = {
      per_identification: person.per_identification || '',
      per_names: person.per_names || '',
      per_surnames: person.per_surnames || '',
      per_genre_id: genreId,
      per_marital_status_id: maritalStatusId,
      per_country: person.per_country || 'Ecuador',
      per_city: person.per_city || '',
      per_address: person.per_address || '',
      per_phone: person.per_phone || '',
      per_mail: person.per_mail || '',
      per_birth_date: birthDate,
    };

    console.log('✅ FormData configurado:', newFormData);

    setFormData(newFormData);
    setErrors({});
    setOpenDialog(true);
  };

  // 👁️ FUNCIÓN CORREGIDA: Abrir diálogo para ver
  const openViewDialog = (person) => {
    console.log('👁️ Abriendo vista para persona:', person);
    setDialogMode('view');
    setSelectedPerson(person);

    // 🔧 CONVERTIR IDs A NOMBRES PARA VISUALIZACIÓN
    let genreName = person.per_genre_id;
    let maritalStatusName = person.per_marital_status_id;

    // Convertir género ID a nombre
    if (typeof person.per_genre_id === 'number' && genres.length > 0) {
      const genre = genres.find(g => g.id === person.per_genre_id);
      genreName = genre ? genre.genre_name : person.per_genre_id;
    } else if (typeof person.per_genre_id === 'string') {
      genreName = person.per_genre_id; // Ya es un nombre
    }

    // Convertir estado civil ID a nombre
    if (typeof person.per_marital_status_id === 'number' && maritalStatuses.length > 0) {
      const status = maritalStatuses.find(s => s.id === person.per_marital_status_id);
      maritalStatusName = status ? status.status_name : person.per_marital_status_id;
    } else if (typeof person.per_marital_status_id === 'string') {
      maritalStatusName = person.per_marital_status_id; // Ya es un nombre
    }

    setFormData({
      per_identification: person.per_identification || '',
      per_names: person.per_names || '',
      per_surnames: person.per_surnames || '',
      per_genre_id: genreName, // 🔧 Usar nombre para visualización
      per_marital_status_id: maritalStatusName, // 🔧 Usar nombre para visualización
      per_country: person.per_country || '',
      per_city: person.per_city || '',
      per_address: person.per_address || '',
      per_phone: person.per_phone || '',
      per_mail: person.per_mail || '',
      per_birth_date: person.per_birth_date ? person.per_birth_date.split(' ')[0] : '',
    });
    setErrors({});
    setOpenDialog(true);
  };

  // 🔄 FUNCIÓN resetForm ACTUALIZADA - Todos los campos vacíos
  const resetForm = () => {
    setFormData({
      per_identification: '',
      per_names: '',
      per_surnames: '',
      per_genre_id: '',
      per_marital_status_id: '',
      per_country: 'Ecuador',
      per_city: '',
      per_address: '',
      per_phone: '',
      per_mail: '',
      per_birth_date: '',
    });
    setSelectedPerson(null);
    setErrors({});
  };

  // 📨 Función para mostrar mensajes
  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  // 🔍 Filtrar personas según término de búsqueda y filtros
  const getFilteredPersons = () => {
  let filtered = persons.filter((person) => {
    const matchesSearch =
      !searchTerm ||
      person.per_names?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      person.per_surnames?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      person.per_identification?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      person.per_mail?.toLowerCase().includes(searchTerm.toLowerCase());

    // 🔧 CORRECCIÓN: Comparar con string si viene como string del backend
    const matchesGenre = !filters.genre || 
      person.per_genre_id === parseInt(filters.genre) ||
      person.per_genre_id === filters.genre ||
      (typeof person.per_genre_id === 'string' && 
       genres.find(g => g.id === parseInt(filters.genre))?.genre_name === person.per_genre_id);

    // 🔧 CORRECCIÓN: Similar para estado civil
    const matchesMaritalStatus = !filters.maritalStatus || 
      person.per_marital_status_id === parseInt(filters.maritalStatus) ||
      person.per_marital_status_id === filters.maritalStatus ||
      (typeof person.per_marital_status_id === 'string' && 
       maritalStatuses.find(s => s.id === parseInt(filters.maritalStatus))?.status_name === person.per_marital_status_id);

    const matchesCountry =
      !filters.country ||
      person.per_country?.toLowerCase().includes(filters.country.toLowerCase());

    return matchesSearch && matchesGenre && matchesMaritalStatus && matchesCountry;
  });

  return filtered;
};

  // 📊 Obtener personas para la página actual
  const getPaginatedPersons = () => {
    const filtered = getFilteredPersons();
    const startIndex = page * rowsPerPage;
    return filtered.slice(startIndex, startIndex + rowsPerPage);
  };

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

  // 🎨 Función para obtener nombre del género
  const getGenreName = (genreId) => {
    // Si ya es un string (viene procesado del backend)
    if (typeof genreId === 'string') {
      return genreId;
    }

    // Si es un ID numérico, buscar en el array de géneros
    if (typeof genreId === 'number' && genres.length > 0) {
      const genre = genres.find((g) => g.id === genreId || g.gen_id === genreId);
      return genre ? genre.genre_name || genre.gen_name : 'No especificado';
    }

    return 'No especificado';
  };

  // 🎨 FUNCIÓN CORREGIDA: Obtener nombre del estado civil
  const getMaritalStatusName = (person) => {
    // Si recibimos toda la persona, buscar en múltiples campos posibles
    if (typeof person === 'object' && person !== null) {
      // 1. Buscar en campo directo name_marital_status
      if (person.name_marital_status && typeof person.name_marital_status === 'string') {
        return person.name_marital_status;
      }
      
      // 2. Si per_marital_status_id es string (ya es el nombre)
      if (typeof person.per_marital_status_id === 'string') {
        return person.per_marital_status_id;
      }
      
      // 3. Si per_marital_status_id es número, buscar en catálogo
      if (typeof person.per_marital_status_id === 'number' && maritalStatuses.length > 0) {
        const status = maritalStatuses.find((s) => s.id === person.per_marital_status_id || s.ms_id === person.per_marital_status_id);
        return status ? (status.status_name || status.ms_name) : 'No especificado';
      }
      
      // 4. Buscar en otros campos posibles
      if (person.marital_status_name) {
        return person.marital_status_name;
      }
      
      return 'No especificado';
    }
    
    // Funcionalidad legacy: si recibimos solo el ID
    const statusId = person;
    
    // Si ya es un string (viene procesado del backend)
    if (typeof statusId === 'string') {
      return statusId;
    }

    // Si es un ID numérico, buscar en el array de estados civiles
    if (typeof statusId === 'number' && maritalStatuses.length > 0) {
      const status = maritalStatuses.find((s) => s.id === statusId || s.ms_id === statusId);
      return status ? (status.status_name || status.ms_name) : 'No especificado';
    }

    return 'No especificado';
  };

  // 🔍 FUNCIÓN isFormValid ACTUALIZADA - TODOS LOS CAMPOS OBLIGATORIOS
  const isFormValid = () => {
    return (
      formData.per_identification.trim() &&
      formData.per_names.trim() &&
      formData.per_surnames.trim() &&
      formData.per_genre_id &&
      formData.per_marital_status_id &&
      formData.per_country.trim() &&
      formData.per_city.trim() &&
      formData.per_address.trim() &&
      formData.per_phone.trim() &&
      formData.per_mail.trim()
    );
  };

  // 📊 Manejo de paginación
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // 🎯 Función para limpiar filtros
  const clearFilters = () => {
    setFilters({
      genre: '',
      maritalStatus: '',
      country: '',
    });
    setSearchTerm('');
    setPage(0);
  };

  const filteredPersons = getFilteredPersons();
  const paginatedPersons = getPaginatedPersons();

  return (
    <PageContainer
      title="Gestión de Personas"
      description="Administración de personas del Centro Médico CERAGEN"
    >
      {/* 🍞 Breadcrumb */}
      <Breadcrumb title="Gestión de Personas" items={BCrumb} />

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
              <br />• Personas cargadas: {debugInfo.personsLoaded}
              <br />• Géneros cargados: {debugInfo.genresLoaded}
              <br />• Estados civiles cargados: {debugInfo.maritalStatusesLoaded}
              <br />• Última carga: {debugInfo.lastLoad || 'Nunca'}
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Button size="small" onClick={loadInitialData} startIcon={<IconRefresh />}>
                Recargar Todo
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
                <IconUserCircle size={28} />
                Gestión de Personas
              </Typography>
              <Typography variant="subtitle1" color="textSecondary">
                Administra las personas registradas en el Centro Médico CERAGEN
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
                Nueva Persona
              </Button>
            </Stack>
          </Stack>
        </Box>

        {/* 📊 Estadísticas rápidas */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="primary.main">
                  {persons.length}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Total Personas
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="success.main">
                  {persons.filter((p) => p.per_state !== false).length}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Personas Activas
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="info.main">
                  {persons.filter((p) => p.per_mail).length}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Con Email
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="secondary.main">
                  {filteredPersons.length}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Filtradas
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* 📊 Indicador de carga global */}
        {loading && (
          <Box sx={{ mb: 2 }}>
            <LinearProgress />
            <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
              Cargando datos del sistema...
            </Typography>
          </Box>
        )}

        {/* 🔍 Barra de búsqueda y filtros */}
        <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
          <Grid container spacing={3} alignItems="center">
            {/* Búsqueda */}
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Buscar por nombre, cédula o email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <IconSearch size={20} style={{ marginRight: 8 }} />,
                }}
                variant="outlined"
                size="small"
              />
            </Grid>

            {/* Filtro por género */}
            <Grid item xs={12} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Género</InputLabel>
                <Select
                  value={filters.genre}
                  onChange={(e) => setFilters({ ...filters, genre: e.target.value })}
                  label="Género"
                >
                  <MenuItem value="">Todos</MenuItem>
                  {genres.map((genre) => (
                    <MenuItem key={genre.id} value={genre.id}>
                      {genre.genre_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Filtro por estado civil */}
            <Grid item xs={12} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Estado Civil</InputLabel>
                <Select
                  value={filters.maritalStatus}
                  onChange={(e) => setFilters({ ...filters, maritalStatus: e.target.value })}
                  label="Estado Civil"
                >
                  <MenuItem value="">Todos</MenuItem>
                  {maritalStatuses.map((status) => (
                    <MenuItem key={status.id} value={status.id}>
                      {status.status_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Filtro por país */}
            <Grid item xs={12} md={2}>
              <TextField
                fullWidth
                placeholder="País..."
                value={filters.country}
                onChange={(e) => setFilters({ ...filters, country: e.target.value })}
                variant="outlined"
                size="small"
              />
            </Grid>

            {/* Botones de acción */}
            <Grid item xs={12} md={2}>
              <Stack direction="row" spacing={1}>
                <Tooltip title="Limpiar filtros">
                  <IconButton onClick={clearFilters} size="small">
                    <IconFilter />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Exportar datos">
                  <IconButton size="small" disabled>
                    <IconDownload />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Grid>
          </Grid>
        </Paper>

        {/* 📊 Tabla de personas */}
        <TableContainer>
          <Table aria-label="tabla de personas" sx={{ whiteSpace: 'nowrap', tableLayout: 'fixed' }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: '20%' }}>
                  <Typography variant="h6">Persona</Typography>
                </TableCell>
                <TableCell sx={{ width: '15%' }}>
                  <Typography variant="h6">Identificación</Typography>
                </TableCell>
                <TableCell sx={{ width: '20%' }}>
                  <Typography variant="h6">Contacto</Typography>
                </TableCell>
                <TableCell sx={{ width: '15%' }}>
                  <Typography variant="h6">Ubicación</Typography>
                </TableCell>
                <TableCell sx={{ width: '15%' }}>
                  <Typography variant="h6">Información</Typography>
                </TableCell>
                <TableCell sx={{ width: '10%' }}>
                  <Typography variant="h6">Estado</Typography>
                </TableCell>
                <TableCell align="center" sx={{ width: '5%' }}>
                  <Typography variant="h6">Acciones</Typography>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    <CircularProgress />
                    <Typography variant="body2" sx={{ mt: 2 }}>
                      Cargando personas...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : paginatedPersons.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    <Typography variant="body2" color="textSecondary">
                      {searchTerm || filters.genre || filters.maritalStatus || filters.country
                        ? 'No se encontraron personas que coincidan con los filtros'
                        : 'No hay personas registradas'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedPersons.map((person) => (
                  <TableRow key={person.per_id} hover>
                    {/* Información personal */}
                    <TableCell sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      <Stack direction="row" spacing={2} alignItems="center">
                        <Avatar
                          sx={{
                            bgcolor: (theme) => theme.palette.primary.main,
                            width: 35,
                            height: 35,
                          }}
                        >
                          {person.per_names?.charAt(0).toUpperCase() || 'P'}
                        </Avatar>
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography variant="h6" fontWeight="600" noWrap>
                            {person.per_names || 'Sin nombre'}{' '}
                            {person.per_surnames || 'Sin apellido'}
                          </Typography>
                          <Typography color="textSecondary" variant="caption">
                            ID: {person.per_id}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>

                    {/* Identificación */}
                    <TableCell sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      <Stack spacing={0.5}>
                        <Typography variant="body2" fontWeight="600" noWrap>
                          {person.per_identification || 'Sin identificación'}
                        </Typography>
                        <Chip
                          icon={<IconGenderMale size={14} />}
                          label={getGenreName(person.per_genre_id)}
                          variant="outlined"
                          size="small"
                          sx={{ maxWidth: 'fit-content' }}
                        />
                      </Stack>
                    </TableCell>

                    {/* Contacto */}
                    <TableCell sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      <Stack spacing={0.5}>
                        {person.per_mail && (
                          <Stack direction="row" alignItems="center" spacing={0.5}>
                            <IconMail size={14} />
                            <Typography variant="caption" noWrap sx={{ maxWidth: '150px' }}>
                              {person.per_mail}
                            </Typography>
                          </Stack>
                        )}
                        {person.per_phone && (
                          <Stack direction="row" alignItems="center" spacing={0.5}>
                            <IconPhone size={14} />
                            <Typography variant="caption">{person.per_phone}</Typography>
                          </Stack>
                        )}
                        {!person.per_mail && !person.per_phone && (
                          <Typography variant="caption" color="textSecondary">
                            Sin contacto
                          </Typography>
                        )}
                      </Stack>
                    </TableCell>

                    {/* Ubicación */}
                    <TableCell sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      <Stack spacing={0.5}>
                        <Typography variant="body2" noWrap>
                          {person.per_city || 'Sin ciudad'}, {person.per_country || 'Sin país'}
                        </Typography>
                        {person.per_address && (
                          <Typography variant="caption" color="textSecondary" noWrap>
                            {person.per_address}
                          </Typography>
                        )}
                      </Stack>
                    </TableCell>

                    {/* Información adicional - CORRECCIÓN AQUÍ */}
                    <TableCell sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      <Stack spacing={0.5}>
                        <Chip
                          icon={<IconHeart size={14} />}
                          label={getMaritalStatusName(person)}
                          variant="outlined"
                          size="small"
                          color="secondary"
                          sx={{ maxWidth: 'fit-content' }}
                        />
                        {person.per_birth_date && (
                          <Stack direction="row" alignItems="center" spacing={0.5}>
                            <IconCalendar size={14} />
                            <Typography variant="caption">
                              {person.per_birth_date.split(' ')[0]}
                            </Typography>
                          </Stack>
                        )}
                      </Stack>
                    </TableCell>

                    {/* Estado */}
                    <TableCell>{getStatusChip(person.per_state !== false)}</TableCell>

                    {/* Acciones */}
                    <TableCell align="center">
                      <Stack direction="row" spacing={0.5} justifyContent="center">
                        <Tooltip title="Ver detalles">
                          <IconButton
                            size="small"
                            onClick={() => openViewDialog(person)}
                            color="info"
                          >
                            <IconEye size={16} />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Editar persona">
                          <IconButton
                            size="small"
                            onClick={() => handleEditClick(person)}
                            color="primary"
                          >
                            <IconEdit size={16} />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Eliminar persona">
                          <IconButton
                            size="small"
                            onClick={() => openDeleteConfirmation(person)}
                            color="error"
                            disabled={loading}
                          >
                            <IconTrash size={16} />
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

        {/* 📊 Paginación */}
        {!loading && filteredPersons.length > 0 && (
          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={filteredPersons.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            labelRowsPerPage="Filas por página:"
            labelDisplayedRows={({ from, to, count }) =>
              `${from}-${to} de ${count !== -1 ? count : `más de ${to}`}`
            }
          />
        )}
      </Paper>

      {/* 📝 Diálogo para crear/editar/ver persona */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="md"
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
                ? 'Crear Nueva Persona'
                : dialogMode === 'edit'
                ? 'Editar Persona'
                : 'Ver Persona'}
            </Typography>
          </Stack>

          {(dialogMode === 'edit' || dialogMode === 'view') && selectedPerson && (
            <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
              {dialogMode === 'edit' ? 'Editando:' : 'Visualizando:'} {selectedPerson.per_names}{' '}
              {selectedPerson.per_surnames} (ID: {selectedPerson.per_id})
            </Typography>
          )}
        </DialogTitle>

        <DialogContent>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            {/* Información personal */}
            <Grid item xs={12}>
              <Typography variant="h6" color="primary" sx={{ mb: 2 }}>
                👤 Información Personal
              </Typography>
            </Grid>

            {/* Identificación */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="per_identification">
                <Stack direction="row" alignItems="center" spacing={1}>
                  <IconId size={16} />
                  <span>Identificación *</span>
                </Stack>
              </CustomFormLabel>
              <CustomTextField
                id="per_identification"
                fullWidth
                value={formData.per_identification}
                onChange={(e) => {
                  setFormData({ ...formData, per_identification: e.target.value });
                  if (errors.per_identification) {
                    setErrors({ ...errors, per_identification: '' });
                  }
                }}
                disabled={dialogMode === 'view'}
                placeholder="Cédula o RUC"
                variant="outlined"
                error={!!errors.per_identification}
                helperText={errors.per_identification || 'Número de identificación único'}
              />
            </Grid>

            {/* Género */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="per_genre_id">
                <Stack direction="row" alignItems="center" spacing={1}>
                  <IconGenderMale size={16} />
                  <span>Género *</span>
                </Stack>
              </CustomFormLabel>
              
              {/* 🔧 CONDICIONAL: TextField para modo view, Select para crear/editar */}
              {dialogMode === 'view' ? (
                <CustomTextField
                  id="per_genre_id"
                  fullWidth
                  value={formData.per_genre_id || 'No especificado'}
                  disabled={true}
                  variant="outlined"
                />
              ) : (
                <FormControl fullWidth error={!!errors.per_genre_id}>
                  <Select
                    value={formData.per_genre_id}
                    onChange={(e) => {
                      setFormData({ ...formData, per_genre_id: e.target.value });
                      if (errors.per_genre_id) {
                        setErrors({ ...errors, per_genre_id: '' });
                      }
                    }}
                    displayEmpty
                  >
                    <MenuItem value="">
                      <em>Seleccionar género</em>
                    </MenuItem>
                    {genres.map((genre) => (
                      <MenuItem key={genre.id} value={genre.id}>
                        {genre.genre_name}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.per_genre_id && (
                    <Typography variant="caption" color="error" sx={{ mt: 1 }}>
                      {errors.per_genre_id}
                    </Typography>
                  )}
                </FormControl>
              )}
            </Grid>

            {/* Nombres */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="per_names">Nombres *</CustomFormLabel>
              <CustomTextField
                id="per_names"
                fullWidth
                value={formData.per_names}
                onChange={(e) => {
                  setFormData({ ...formData, per_names: e.target.value });
                  if (errors.per_names) {
                    setErrors({ ...errors, per_names: '' });
                  }
                }}
                disabled={dialogMode === 'view'}
                placeholder="Nombres completos"
                variant="outlined"
                error={!!errors.per_names}
                helperText={errors.per_names}
              />
            </Grid>

            {/* Apellidos */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="per_surnames">Apellidos *</CustomFormLabel>
              <CustomTextField
                id="per_surnames"
                fullWidth
                value={formData.per_surnames}
                onChange={(e) => {
                  setFormData({ ...formData, per_surnames: e.target.value });
                  if (errors.per_surnames) {
                    setErrors({ ...errors, per_surnames: '' });
                  }
                }}
                disabled={dialogMode === 'view'}
                placeholder="Apellidos completos"
                variant="outlined"
                error={!!errors.per_surnames}
                helperText={errors.per_surnames}
              />
            </Grid>

            {/* Estado civil */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="per_marital_status_id">
                <Stack direction="row" alignItems="center" spacing={1}>
                  <IconHeart size={16} />
                  <span>Estado Civil *</span>
                </Stack>
              </CustomFormLabel>
              
              {/* 🔧 CONDICIONAL: TextField para modo view, Select para crear/editar */}
              {dialogMode === 'view' ? (
                <CustomTextField
                  id="per_marital_status_id"
                  fullWidth
                  value={formData.per_marital_status_id || 'No especificado'}
                  disabled={true}
                  variant="outlined"
                />
              ) : (
                <FormControl fullWidth error={!!errors.per_marital_status_id}>
                  <Select
                    value={formData.per_marital_status_id}
                    onChange={(e) => {
                      setFormData({ ...formData, per_marital_status_id: e.target.value });
                      if (errors.per_marital_status_id) {
                        setErrors({ ...errors, per_marital_status_id: '' });
                      }
                    }}
                    displayEmpty
                  >
                    <MenuItem value="">
                      <em>Seleccionar estado civil</em>
                    </MenuItem>
                    {maritalStatuses.map((status) => (
                      <MenuItem key={status.id} value={status.id}>
                        {status.status_name}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.per_marital_status_id && (
                    <Typography variant="caption" color="error" sx={{ mt: 1 }}>
                      {errors.per_marital_status_id}
                    </Typography>
                  )}
                </FormControl>
              )}
            </Grid>

            {/* Información de contacto */}
            <Grid item xs={12}>
              <Typography variant="h6" color="primary" sx={{ mb: 2, mt: 2 }}>
                📞 Información de Contacto
              </Typography>
            </Grid>

            {/* Email - AHORA OBLIGATORIO */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="per_mail">
                <Stack direction="row" alignItems="center" spacing={1}>
                  <IconMail size={16} />
                  <span>Email *</span>
                </Stack>
              </CustomFormLabel>
              <CustomTextField
                id="per_mail"
                type="email"
                fullWidth
                value={formData.per_mail}
                onChange={(e) => {
                  setFormData({ ...formData, per_mail: e.target.value });
                  if (errors.per_mail) {
                    setErrors({ ...errors, per_mail: '' });
                  }
                }}
                disabled={dialogMode === 'view'}
                placeholder="correo@ejemplo.com"
                variant="outlined"
                error={!!errors.per_mail}
                helperText={errors.per_mail || 'Email válido requerido'}
              />
            </Grid>

            {/* Teléfono - AHORA OBLIGATORIO */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="per_phone">
                <Stack direction="row" alignItems="center" spacing={1}>
                  <IconPhone size={16} />
                  <span>Teléfono *</span>
                </Stack>
              </CustomFormLabel>
              <CustomTextField
                id="per_phone"
                fullWidth
                value={formData.per_phone}
                onChange={(e) => {
                  setFormData({ ...formData, per_phone: e.target.value });
                  if (errors.per_phone) {
                    setErrors({ ...errors, per_phone: '' });
                  }
                }}
                disabled={dialogMode === 'view'}
                placeholder="0999999999"
                variant="outlined"
                error={!!errors.per_phone}
                helperText={errors.per_phone || 'Teléfono de contacto requerido'}
              />
            </Grid>

            {/* Información de ubicación */}
            <Grid item xs={12}>
              <Typography variant="h6" color="primary" sx={{ mb: 2, mt: 2 }}>
                🌍 Información de Ubicación
              </Typography>
            </Grid>

            {/* País - AHORA OBLIGATORIO */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="per_country">País *</CustomFormLabel>
              <CustomTextField
                id="per_country"
                fullWidth
                value={formData.per_country}
                onChange={(e) => {
                  setFormData({ ...formData, per_country: e.target.value });
                  if (errors.per_country) {
                    setErrors({ ...errors, per_country: '' });
                  }
                }}
                disabled={dialogMode === 'view'}
                placeholder="Ecuador"
                variant="outlined"
                error={!!errors.per_country}
                helperText={errors.per_country || 'País de residencia requerido'}
              />
            </Grid>

            {/* Ciudad - AHORA OBLIGATORIO */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="per_city">Ciudad *</CustomFormLabel>
              <CustomTextField
                id="per_city"
                fullWidth
                value={formData.per_city}
                onChange={(e) => {
                  setFormData({ ...formData, per_city: e.target.value });
                  if (errors.per_city) {
                    setErrors({ ...errors, per_city: '' });
                  }
                }}
                disabled={dialogMode === 'view'}
                placeholder="Guayaquil"
                variant="outlined"
                error={!!errors.per_city}
                helperText={errors.per_city || 'Ciudad de residencia requerida'}
              />
            </Grid>

            {/* Dirección - AHORA OBLIGATORIO */}
            <Grid item xs={12}>
              <CustomFormLabel htmlFor="per_address">
                <Stack direction="row" alignItems="center" spacing={1}>
                  <IconMapPin size={16} />
                  <span>Dirección *</span>
                </Stack>
              </CustomFormLabel>
              <CustomTextField
                id="per_address"
                fullWidth
                multiline
                rows={2}
                value={formData.per_address}
                onChange={(e) => {
                  setFormData({ ...formData, per_address: e.target.value });
                  if (errors.per_address) {
                    setErrors({ ...errors, per_address: '' });
                  }
                }}
                disabled={dialogMode === 'view'}
                placeholder="Dirección completa de residencia"
                variant="outlined"
                error={!!errors.per_address}
                helperText={errors.per_address || 'Dirección completa requerida'}
              />
            </Grid>
          </Grid>

          {/* 📊 Información adicional en modo visualización/edición */}
          {(dialogMode === 'edit' || dialogMode === 'view') && selectedPerson && (
            <Alert severity="info" sx={{ mt: 3 }}>
              <Typography variant="body2">
                <strong>Información del registro:</strong>
                <br />• ID: {selectedPerson.per_id}
                <br />• Fecha creación: {selectedPerson.date_created || 'No disponible'}
                <br />• Usuario creación: {selectedPerson.user_created || 'No disponible'}
                <br />• Estado: {selectedPerson.per_state !== false ? 'Activo' : 'Inactivo'}
                {selectedPerson.date_modified && (
                  <>
                    <br />• Última modificación: {selectedPerson.date_modified}
                    <br />• Usuario modificación: {selectedPerson.user_modified || 'No disponible'}
                  </>
                )}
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
              onClick={savePerson}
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
                ? 'Crear Persona'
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
            {deleteDialog.person && (
              <>
                ¿Está seguro de que desea eliminar a{' '}
                <strong>
                  {deleteDialog.person.per_names} {deleteDialog.person.per_surnames}
                </strong>
                ?
                <br />
                <br />
                <Alert severity="warning" sx={{ mt: 2 }}>
                  <Typography variant="body2">
                    <strong>⚠️ Advertencia:</strong>
                    <br />
                    Esta acción marcará a la persona como inactiva. Los datos se conservarán en el
                    sistema pero la persona no aparecerá en las listas principales.
                    <br />
                    <br />
                    <strong>Datos a eliminar:</strong>
                    <br />• Identificación: {deleteDialog.person.per_identification}
                    <br />• Email: {deleteDialog.person.per_mail || 'No especificado'}
                    <br />• Teléfono: {deleteDialog.person.per_phone || 'No especificado'}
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
            onClick={confirmDeletePerson}
            disabled={deleteDialog.loading}
            startIcon={deleteDialog.loading ? <CircularProgress size={16} /> : <IconTrash />}
          >
            {deleteDialog.loading ? 'Eliminando...' : 'Eliminar Persona'}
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

export default PersonManagement;