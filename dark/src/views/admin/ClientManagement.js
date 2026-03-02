import React, { useState, useEffect, forwardRef } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Stack,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  CircularProgress,
  Alert,
  Chip,
  IconButton,
  Tooltip,
  Grid,
  FormControl,
  Select,
  MenuItem,
  Slide,
  LinearProgress,
  Fab,
} from '@mui/material';

// Icons
import {
  IconPlus,
  IconEdit,
  IconEye,
  IconTrash,
  IconSearch,
  IconUsers,
  IconRefresh,
  IconFilter,
  IconDownload,
  IconBuilding,
} from '@tabler/icons';

// Components
import PageContainer from 'src/components/container/PageContainer';
import Breadcrumb from 'src/layouts/full/shared/breadcrumb/Breadcrumb';
import CustomFormLabel from 'src/components/forms/theme-elements/CustomFormLabel';
import CustomTextField from 'src/components/forms/theme-elements/CustomTextField';
import CustomSnackbar from 'src/components/custom/CustomSnackbar';

// Transición para el diálogo
const Transition = forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

// Breadcrumb
const BCrumb = [
  { to: '/', title: 'Inicio' },
  { to: '/admin', title: 'Administración' },
  { title: 'Gestión de Clientes' },
];

const ClientManagement = () => {
  // 🎯 Estados principales
  const [clients, setClients] = useState([]);
  const [persons, setPersons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState('create'); // 'create', 'edit', 'view'
  const [selectedClient, setSelectedClient] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // 🎯 Estados del formulario
  const [formData, setFormData] = useState({
    cli_person_id: '',
    cli_identification: '',
    cli_name: '',
    cli_address_bill: '',
    cli_mail_bill: '',
    cli_state: true,
  });

  // 🎯 Estados auxiliares
  const [errors, setErrors] = useState({});
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, client: null, loading: false });
  const [personSearch, setPersonSearch] = useState('');
  const [personSearchLoading, setPersonSearchLoading] = useState(false);

  // 🎯 Estados de debug
  const [debugInfo, setDebugInfo] = useState({
    tokenExists: false,
    tokenLength: 0,
    clientsLoaded: 0,
    lastLoad: null,
  });

  // 🔧 FUNCIÓN: Obtener headers con token
  const getRequestHeaders = () => {
    const token = localStorage.getItem('token');
    if (!token) {
      showSnackbar('❌ No se encontró token de autenticación', 'error');
      return null;
    }

    setDebugInfo(prev => ({
      ...prev,
      tokenExists: true,
      tokenLength: token.length
    }));

    return {
      'Content-Type': 'application/json',
      'tokenapp': token, // Usar 'tokenapp' según errores comunes
    };
  };

  // 🔧 FUNCIÓN: Extraer datos de respuestas anidadas (según errores comunes)
  const extractData = (response) => {
    let data = response;
    
    // Desenrollar hasta encontrar el array real
    while (data && data.data && !Array.isArray(data.data) && typeof data.data === 'object') {
      data = data.data;
    }
    
    // Si encontramos el array, devolverlo
    if (data && Array.isArray(data.data)) {
      return data.data;
    }
    
    // Si la data misma es un array, devolverla
    if (Array.isArray(data)) {
      return data;
    }
    
    // Fallback
    return [];
  };

  // 📥 FUNCIÓN: Cargar clientes
  const loadClients = async () => {
    console.log('🔄 Iniciando carga de clientes...');
    
    try {
      const headers = getRequestHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/admin/clients/list', {
        method: 'GET',
        headers: headers,
        mode: 'cors',
        cache: 'no-cache',
      });

      console.log('📡 Status de respuesta clientes:', response.status);

      if (response.ok && response.status === 200) {
        const data = await response.json();
        console.log('✅ Respuesta completa del backend:', data);

        if (data.result === true) {
          const clientsArray = extractData(data);
          console.log('✅ Clientes extraídos:', clientsArray);
          
          setClients(clientsArray);
          setDebugInfo(prev => ({
            ...prev,
            clientsLoaded: clientsArray.length,
            lastLoad: new Date().toLocaleTimeString()
          }));
          
          showSnackbar(`✅ ${clientsArray.length} clientes cargados exitosamente`, 'success');
        } else {
          console.error('❌ Resultado false:', data.message);
          setClients([]);
          showSnackbar(`Error: ${data.message || 'Error desconocido'}`, 'error');
        }
      } else {
        const errorText = await response.text();
        console.error('❌ Error HTTP:', response.status, errorText);
        setClients([]);
        showSnackbar(`Error HTTP ${response.status}: ${errorText}`, 'error');
      }
    } catch (error) {
      console.error('❌ Error completo cargando clientes:', error);
      setClients([]);
      showSnackbar(`Error de conexión: ${error.message}`, 'error');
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
        mode: 'cors',
        cache: 'no-cache',
      });

      if (response.ok && response.status === 200) {
        const data = await response.json();
        
        if (data.result === true) {
          const personsArray = extractData(data);
          setPersons(personsArray);
          console.log(`✅ ${personsArray.length} personas cargadas`);
        } else {
          setPersons([]);
          showSnackbar('No se pudieron cargar las personas', 'warning');
        }
      } else {
        setPersons([]);
        showSnackbar('Error al cargar personas', 'error');
      }
    } catch (error) {
      console.error('❌ Error cargando personas:', error);
      setPersons([]);
      showSnackbar(`Error al cargar personas: ${error.message}`, 'error');
    }
  };

  // 🚀 FUNCIÓN: Cargar datos iniciales
  const loadInitialData = async () => {
    setLoading(true);
    await Promise.all([loadClients(), loadPersons()]);
    setLoading(false);
  };

  // 🎯 Effect inicial
  useEffect(() => {
    loadInitialData();
  }, []);

  // 💾 FUNCIÓN: Guardar cliente
  const saveClient = async () => {
    if (!validateForm()) {
      showSnackbar('Por favor, corrija los errores en el formulario', 'error');
      return;
    }

    setLoading(true);
    
    try {
      const headers = getRequestHeaders();
      if (!headers) return;

      const url = dialogMode === 'create'
        ? 'http://127.0.0.1:5000/admin/clients/add'
        : 'http://127.0.0.1:5000/admin/clients/update';

      const method = dialogMode === 'create' ? 'POST' : 'PATCH';

      // Preparar datos según el modo
      const requestData = dialogMode === 'create' ? {
        cli_person_id: parseInt(formData.cli_person_id),
        cli_identification: formData.cli_identification.trim(),
        cli_name: formData.cli_name.trim(),
        cli_address_bill: formData.cli_address_bill.trim(),
        cli_mail_bill: formData.cli_mail_bill.trim(),
        cli_state: formData.cli_state,
        user_created: 'admin' // TODO: Obtener del contexto de usuario
      } : {
        cli_id: selectedClient.cli_id,
        cli_person_id: parseInt(formData.cli_person_id),
        cli_identification: formData.cli_identification.trim(),
        cli_name: formData.cli_name.trim(),
        cli_address_bill: formData.cli_address_bill.trim(),
        cli_mail_bill: formData.cli_mail_bill.trim(),
        cli_state: formData.cli_state,
        user_modified: 'admin' // TODO: Obtener del contexto de usuario
      };

      console.log('🔍 Datos a enviar:', requestData);

      const response = await fetch(url, {
        method: method,
        headers: headers,
        body: JSON.stringify(requestData),
      });

      const data = await response.json();
      console.log('📨 Respuesta del servidor:', data);

      if (data.result) {
        showSnackbar(
          dialogMode === 'create'
            ? '✅ Cliente creado correctamente'
            : '✅ Cliente actualizado correctamente',
          'success'
        );
        setOpenDialog(false);
        await loadClients();
        resetForm();
      } else {
        const errorMessage = data.message || 'Error desconocido del servidor';
        showSnackbar(`❌ Error al guardar cliente: ${errorMessage}`, 'error');
      }
    } catch (error) {
      console.error('❌ Error completo en saveClient:', error);
      showSnackbar(`❌ Error de conexión: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  // 🗑️ FUNCIÓN: Eliminar cliente
  const deleteClient = async () => {
    if (!deleteDialog.client) return;

    setDeleteDialog(prev => ({ ...prev, loading: true }));
    
    try {
      const headers = getRequestHeaders();
      if (!headers) return;

      const response = await fetch(
        `http://127.0.0.1:5000/admin/clients/delete/${deleteDialog.client.cli_id}/admin`,
        {
          method: 'DELETE',
          headers: headers,
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data.result) {
          showSnackbar('✅ Cliente eliminado correctamente', 'success');
          setDeleteDialog({ open: false, client: null, loading: false });
          await loadClients();
        } else {
          showSnackbar(`❌ Error al eliminar: ${data.message}`, 'error');
        }
      } else {
        const errorText = await response.text();
        showSnackbar(`❌ Error HTTP ${response.status}: ${errorText}`, 'error');
      }
    } catch (error) {
      console.error('❌ Error eliminando cliente:', error);
      showSnackbar(`❌ Error de conexión: ${error.message}`, 'error');
    } finally {
      setDeleteDialog(prev => ({ ...prev, loading: false }));
    }
  };

  // 🔍 FUNCIÓN: Validar formulario
  const validateForm = () => {
    const newErrors = {};

    if (!formData.cli_person_id) {
      newErrors.cli_person_id = 'Seleccione una persona';
    }

    if (!formData.cli_identification.trim()) {
      newErrors.cli_identification = 'La cédula es requerida';
    } else if (formData.cli_identification.length < 8) {
      newErrors.cli_identification = 'La cédula debe tener al menos 8 caracteres';
    }

    if (!formData.cli_name.trim()) {
      newErrors.cli_name = 'El nombre del cliente es requerido';
    }

    if (formData.cli_mail_bill && !/\S+@\S+\.\S+/.test(formData.cli_mail_bill)) {
      newErrors.cli_mail_bill = 'El formato del email no es válido';
    }

    // Validación: No permitir crear cliente si ya existe con la misma cédula
    if (
      dialogMode === 'create' &&
      formData.cli_identification &&
      clients.some(c => c.cli_identification === formData.cli_identification.trim())
    ) {
      newErrors.cli_identification = 'Ya existe un cliente con esta cédula.';
    }

    // Validación: No permitir crear cliente si ya existe con la misma persona
    if (
      dialogMode === 'create' &&
      formData.cli_person_id &&
      clients.some(c => String(c.cli_person_id) === String(formData.cli_person_id))
    ) {
      newErrors.cli_person_id = 'Esta persona ya está registrada como cliente.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 🎯 FUNCIÓN: Abrir diálogo
  const openCreateDialog = () => {
    resetForm();
    setDialogMode('create');
    setOpenDialog(true);
  };

  const openEditDialog = (client) => {
    setSelectedClient(client);
    setFormData({
      cli_person_id: client.cli_person_id,
      cli_identification: client.cli_identification,
      cli_name: client.cli_name,
      cli_address_bill: client.cli_address_bill || '',
      cli_mail_bill: client.cli_mail_bill || '',
      cli_state: client.cli_state !== false,
    });
    setErrors({});
    setDialogMode('edit');
    setOpenDialog(true);
  };

  const openViewDialog = (client) => {
    setSelectedClient(client);
    setFormData({
      cli_person_id: client.cli_person_id,
      cli_identification: client.cli_identification,
      cli_name: client.cli_name,
      cli_address_bill: client.cli_address_bill || '',
      cli_mail_bill: client.cli_mail_bill || '',
      cli_state: client.cli_state !== false,
    });
    setErrors({});
    setDialogMode('view');
    setOpenDialog(true);
  };

  // 🔄 FUNCIÓN: Resetear formulario
  const resetForm = () => {
    setFormData({
      cli_person_id: '',
      cli_identification: '',
      cli_name: '',
      cli_address_bill: '',
      cli_mail_bill: '',
      cli_state: true,
    });
    setSelectedClient(null);
    setErrors({});
    setPersonSearch('');
  };

  // 📨 FUNCIÓN: Mostrar notificaciones
  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  // 🔍 FUNCIÓN: Filtrar clientes
  const getFilteredClients = () => {
    return clients.filter((client) => {
      const person = persons.find(p => p.per_id === client.cli_person_id);
      const matchesSearch =
        !searchTerm ||
        client.cli_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.cli_identification?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.cli_mail_bill?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        person?.per_names?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        person?.per_surnames?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });
  };

  // 📊 FUNCIÓN: Obtener clientes paginados
  const getPaginatedClients = () => {
    const filtered = getFilteredClients();
    const startIndex = page * rowsPerPage;
    return filtered.slice(startIndex, startIndex + rowsPerPage);
  };

  // 🎨 FUNCIÓN: Obtener nombre de persona
  const getPersonName = (personId) => {
    const person = persons.find(p => p.per_id === personId);
    return person ? `${person.per_names} ${person.per_surnames}` : 'No asignado';
  };

  // 🎨 FUNCIÓN: Chip de estado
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

  // 🔍 FUNCIÓN: Buscar persona por cédula
  const handlePersonSearch = async () => {
    setPersonSearchLoading(true);
    try {
      const found = persons.find(p => p.per_identification === personSearch.trim());
      if (found) {
        setFormData(prev => ({
          ...prev,
          cli_person_id: found.per_id,
          cli_identification: found.per_identification,
          cli_name: `${found.per_names} ${found.per_surnames}`,
        }));
        showSnackbar('Datos de persona encontrados y cargados', 'success');
      } else {
        showSnackbar('No se encontró persona con esa cédula', 'warning');
      }
    } catch {
      showSnackbar('Error al buscar persona', 'error');
    }
    setPersonSearchLoading(false);
  };

  // 🎯 Variables auxiliares
  const filteredClients = getFilteredClients();
  const paginatedClients = getPaginatedClients();

  // Filtrar personas disponibles (que no sean clientes ya)
  const availablePersons = dialogMode !== 'create'
    ? persons
    : persons.filter(person =>
        !clients.some(c => String(c.cli_person_id) === String(person.per_id))
      );

  return (
    <PageContainer
      title="Gestión de Clientes"
      description="Administración de clientes del centro médico CERAGEN"
    >
      {/* 🍞 Breadcrumb */}
      <Breadcrumb title="Gestión de Clientes" items={BCrumb} />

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
              <br />• Clientes cargados: {debugInfo.clientsLoaded}
              <br />• Última carga: {debugInfo.lastLoad || 'Nunca'}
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
                <IconBuilding size={28} />
                Gestión de Clientes
              </Typography>
              <Typography variant="subtitle1" color="textSecondary">
                Administra los clientes del Centro Médico CERAGEN
              </Typography>
            </Box>

            <Stack direction="row" spacing={2}>
              <Button
                variant="contained"
                startIcon={<IconPlus />}
                onClick={openCreateDialog}
                disabled={loading}
              >
                Nuevo Cliente
              </Button>
              <Button
                variant="outlined"
                startIcon={<IconRefresh />}
                onClick={loadInitialData}
                disabled={loading}
              >
                Actualizar
              </Button>
            </Stack>
          </Stack>
        </Box>

        {/* 🚨 Alert de error de conexión */}
        {!loading && clients.length === 0 && !searchTerm && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>
              ⚠️ No se pudieron cargar los clientes
            </Typography>
            <Typography variant="body2">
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
            placeholder="Buscar por nombre, cédula o email de cliente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: <IconSearch size={20} style={{ marginRight: 8 }} />,
            }}
            variant="outlined"
          />
        </Box>

        {/* 📊 Estadísticas rápidas */}
        <Box sx={{ mt: 3, mb: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={4}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="h4" color="primary.main">
                  {clients.filter((c) => c.cli_state !== false).length}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Clientes Activos
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="h4" color="success.main">
                  {clients.length}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Total Clientes
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="h4" color="secondary.main">
                  {persons.length}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Personas Disponibles
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Box>

        {/* 📊 Tabla de clientes */}
        <Paper variant="outlined">
          <TableContainer>
            <Table aria-label="tabla de clientes" sx={{ whiteSpace: 'nowrap' }}>
              <TableHead>
                <TableRow>
                  <TableCell>
                    <Typography variant="h6">Cliente</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="h6">Identificación</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="h6">Persona Asociada</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="h6">Contacto</Typography>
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
                    <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                      <CircularProgress />
                      <Typography variant="body2" sx={{ mt: 2 }}>
                        Cargando clientes...
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : paginatedClients.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="textSecondary">
                        {searchTerm
                          ? 'No se encontraron clientes con ese criterio de búsqueda'
                          : 'No hay clientes registrados'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedClients.map((client) => (
                    <TableRow key={client.cli_id}>
                      <TableCell>
                        <Box>
                          <Typography variant="subtitle2" fontWeight="bold">
                            {client.cli_name}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            ID: {client.cli_id}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{client.cli_identification}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {getPersonName(client.cli_person_id)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2">
                            {client.cli_mail_bill || 'Sin email'}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {client.cli_address_bill || 'Sin dirección'}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{getStatusChip(client.cli_state)}</TableCell>
                      <TableCell align="center">
                        <Stack direction="row" spacing={1} justifyContent="center">
                          <Tooltip title="Ver detalles">
                            <IconButton
                              size="small"
                              onClick={() => openViewDialog(client)}
                              color="info"
                            >
                              <IconEye />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Editar cliente">
                            <IconButton
                              size="small"
                              onClick={() => openEditDialog(client)}
                              color="primary"
                            >
                              <IconEdit />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Eliminar cliente">
                            <IconButton
                              size="small"
                              onClick={() => setDeleteDialog({ open: true, client, loading: false })}
                              color="error"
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

          {/* 📊 Paginación */}
          {!loading && filteredClients.length > 0 && (
            <TablePagination
              component="div"
              count={filteredClients.length}
              page={page}
              onPageChange={(e, newPage) => setPage(newPage)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
              rowsPerPageOptions={[5, 10, 25]}
              labelRowsPerPage="Filas por página:"
              labelDisplayedRows={({ from, to, count }) =>
                `${from}-${to} de ${count !== -1 ? count : `más de ${to}`}`
              }
            />
          )}
        </Paper>
      </Paper>

      {/* 📝 Diálogo para crear/editar/ver cliente */}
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
                ? 'Crear Nuevo Cliente'
                : dialogMode === 'edit'
                ? 'Editar Cliente'
                : 'Ver Detalles del Cliente'}
            </Typography>
          </Stack>
        </DialogTitle>

        <DialogContent>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            {/* Búsqueda de persona por cédula */}
            {dialogMode === 'create' && (
              <Grid item xs={12}>
                <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 1, border: 1, borderColor: 'divider' }}>
                  <Typography variant="subtitle2" sx={{ mb: 2 }}>
                    🔍 Búsqueda rápida por cédula
                  </Typography>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <TextField
                      label="Cédula de la persona"
                      value={personSearch}
                      onChange={(e) => setPersonSearch(e.target.value)}
                      size="small"
                      sx={{ flexGrow: 1 }}
                    />
                    <Button
                      variant="outlined"
                      onClick={handlePersonSearch}
                      disabled={!personSearch.trim() || personSearchLoading}
                      startIcon={personSearchLoading ? <CircularProgress size={16} /> : <IconSearch />}
                    >
                      Buscar
                    </Button>
                  </Stack>
                </Box>
              </Grid>
            )}

            {/* Selección de persona */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="cli_person_id">Persona *</CustomFormLabel>
              <FormControl fullWidth error={!!errors.cli_person_id}>
                <Select
                  id="cli_person_id"
                  value={formData.cli_person_id}
                  onChange={(e) => {
                    const selectedPerson = persons.find(p => String(p.per_id) === String(e.target.value));
                    setFormData({
                      ...formData,
                      cli_person_id: e.target.value,
                      cli_identification: selectedPerson ? selectedPerson.per_identification : '',
                      cli_name: selectedPerson ? `${selectedPerson.per_names} ${selectedPerson.per_surnames}` : ''
                    });
                  }}
                  disabled={dialogMode === 'view'}
                  displayEmpty
                >
                  <MenuItem value="">
                    <em>Seleccionar persona</em>
                  </MenuItem>
                  {availablePersons.map(person => (
                    <MenuItem key={person.per_id} value={person.per_id}>
                      {person.per_names} {person.per_surnames} ({person.per_identification})
                    </MenuItem>
                  ))}
                </Select>
                {errors.cli_person_id && (
                  <Typography variant="caption" color="error" sx={{ mt: 1 }}>
                    {errors.cli_person_id}
                  </Typography>
                )}
              </FormControl>
            </Grid>

            {/* Cédula */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="cli_identification">Cédula *</CustomFormLabel>
              <CustomTextField
                id="cli_identification"
                fullWidth
                value={formData.cli_identification}
                onChange={(e) => setFormData({ ...formData, cli_identification: e.target.value })}
                disabled={dialogMode === 'view'}
                error={!!errors.cli_identification}
                helperText={errors.cli_identification}
              />
            </Grid>

            {/* Nombre del cliente */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="cli_name">Nombre del Cliente *</CustomFormLabel>
              <CustomTextField
                id="cli_name"
                fullWidth
                value={formData.cli_name}
                onChange={(e) => setFormData({ ...formData, cli_name: e.target.value })}
                disabled={dialogMode === 'view'}
                error={!!errors.cli_name}
                helperText={errors.cli_name}
              />
            </Grid>

            {/* Email de facturación */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="cli_mail_bill">Email de Facturación</CustomFormLabel>
              <CustomTextField
                id="cli_mail_bill"
                fullWidth
                type="email"
                value={formData.cli_mail_bill}
                onChange={(e) => setFormData({ ...formData, cli_mail_bill: e.target.value })}
                disabled={dialogMode === 'view'}
                error={!!errors.cli_mail_bill}
                helperText={errors.cli_mail_bill}
              />
            </Grid>

            {/* Dirección de facturación */}
            <Grid item xs={12}>
              <CustomFormLabel htmlFor="cli_address_bill">Dirección de Facturación</CustomFormLabel>
              <CustomTextField
                id="cli_address_bill"
                fullWidth
                multiline
                rows={2}
                value={formData.cli_address_bill}
                onChange={(e) => setFormData({ ...formData, cli_address_bill: e.target.value })}
                disabled={dialogMode === 'view'}
              />
            </Grid>

            {/* Estado */}
            {dialogMode !== 'create' && (
              <Grid item xs={12} md={6}>
                <CustomFormLabel htmlFor="cli_state">Estado</CustomFormLabel>
                <FormControl fullWidth>
                  <Select
                    id="cli_state"
                    value={formData.cli_state}
                    onChange={(e) => setFormData({ ...formData, cli_state: e.target.value })}
                    disabled={dialogMode === 'view'}
                  >
                    <MenuItem value={true}>Activo</MenuItem>
                    <MenuItem value={false}>Inactivo</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            )}
          </Grid>
        </DialogContent>

        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setOpenDialog(false)} color="inherit">
            {dialogMode === 'view' ? 'Cerrar' : 'Cancelar'}
          </Button>
          {dialogMode !== 'view' && (
            <Button
              onClick={saveClient}
              variant="contained"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={16} /> : null}
            >
              {dialogMode === 'create' ? 'Crear Cliente' : 'Actualizar Cliente'}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* 🗑️ Diálogo de confirmación de eliminación */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => !deleteDialog.loading && setDeleteDialog({ open: false, client: null, loading: false })}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6" color="error">
            ⚠️ Confirmar Eliminación
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1">
            ¿Está seguro que desea eliminar el cliente{' '}
            <strong>{deleteDialog.client?.cli_name}</strong>?
          </Typography>
          <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
            Esta acción no se puede deshacer.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setDeleteDialog({ open: false, client: null, loading: false })}
            disabled={deleteDialog.loading}
          >
            Cancelar
          </Button>
          <Button
            onClick={deleteClient}
            color="error"
            variant="contained"
            disabled={deleteDialog.loading}
            startIcon={deleteDialog.loading ? <CircularProgress size={16} /> : <IconTrash />}
          >
            {deleteDialog.loading ? 'Eliminando...' : 'Eliminar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* 📨 Snackbar para notificaciones */}
      <CustomSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={() => setSnackbar({ open: false, message: '', severity: 'info' })}
      />


    </PageContainer>
  );
};

export default ClientManagement;