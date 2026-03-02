import React, { useState, useEffect } from 'react';
import {
  Typography, Box, Table, TableBody, TableCell, TableHead, TableRow, Avatar, Chip, Paper,
  TableContainer, Stack, Button, IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  Grid, Alert, Snackbar, TextField, CircularProgress, Tooltip, FormControl, InputLabel, Select,
  MenuItem, DialogContentText, Slide, LinearProgress, TablePagination, Card, CardContent
} from '@mui/material';
import {
  IconPlus, IconEdit, IconTrash, IconEye, IconSearch, IconRefresh, IconUserCircle,
  IconAlertTriangle, IconCheck, IconExclamationMark, IconMail, IconPhone, IconMapPin,
  IconHeart, IconFilter, IconDownload, IconId, IconUsers
} from '@tabler/icons';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from '../../components/container/PageContainer';
import CustomTextField from '../../components/forms/theme-elements/CustomTextField';
import CustomOutlinedButton from '../../components/forms/theme-elements/CustomOutlinedButton';
import CustomFormLabel from '../../components/forms/theme-elements/CustomFormLabel';

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const PatientManagement = () => {
  const [patients, setPatients] = useState([]);
  const [persons, setPersons] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState('create');
  const [allergies, setAllergies] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, patient: null, loading: false });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [formData, setFormData] = useState({
    pat_person_id: '',
    pat_client_id: '',
    pat_code: '',
    pat_medical_conditions: '',
    pat_allergies: '',
    pat_blood_type: '',
    pat_emergency_contact_name: '',
    pat_emergency_contact_phone: '',
    pat_state: true,
    user_created: 'admin'
  });
  const [errors, setErrors] = useState({});
  const [personSearch, setPersonSearch] = useState('');
  const [personSearchLoading, setPersonSearchLoading] = useState(false);

  const BCrumb = [
    { to: '/', title: 'Inicio' },
    { to: '/admin', title: 'Administración' },
    { title: 'Gestión de Pacientes' },
  ];

  const getAuthToken = () => localStorage.getItem('token');
  const getRequestHeaders = () => {
    const token = getAuthToken();
    if (!token) return null;
    return {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      tokenapp: token,
    };
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
  setLoading(true);
  await Promise.all([
    loadPatients(),
    loadPersons(),
    loadClients(),
    loadAllergies(), // 👈 nuevo
  ]);
  setLoading(false);
};


  const loadPatients = async () => {
    try {
      const headers = getRequestHeaders();
      if (!headers) return;
      const response = await fetch('http://127.0.0.1:5000/admin/patients/list', { method: 'GET', headers });
      const data = await response.json();
      console.log('Respuesta de /admin/patients/list:', data);

      if (data.result && Array.isArray(data.data)) {
        setPatients(data.data);
        console.log('Pacientes cargados (data.data):', data.data);
      } else if (data.result && data.data && Array.isArray(data.data.data)) {
        setPatients(data.data.data);
        console.log('Pacientes cargados (data.data.data):', data.data.data);
      } else {
        setPatients([]);
        showSnackbar('No se encontraron pacientes', 'warning');
        console.warn('Estructura inesperada en pacientes:', data);
      }
    } catch (error) {
      setPatients([]);
      showSnackbar('Error al cargar pacientes', 'error');
      console.error('Error al cargar pacientes:', error);
    }
  };

  const loadAllergies = async () => {
  try {
    const headers = getRequestHeaders();
    if (!headers) return;
    const response = await fetch('http://127.0.0.1:5000/clinic/AllergyCatalog/list', { method: 'GET', headers });
    const data = await response.json();
    if (data.result && data.data && Array.isArray(data.data.data)) {
      setAllergies(data.data.data);
    } else {
      setAllergies([]);
    }
  } catch {
    setAllergies([]);
  }
};


  const loadPersons = async () => {
    try {
      const headers = getRequestHeaders();
      if (!headers) return;
      const response = await fetch('http://127.0.0.1:5000/admin/persons/list', { method: 'GET', headers });
      const data = await response.json();
      if (data.result && data.data && data.data.result && Array.isArray(data.data.data)) {
        setPersons(data.data.data);
      } else {
        setPersons([]);
      }
    } catch (error) {
      setPersons([]);
    }
  };

  const loadClients = async () => {
    try {
      const headers = getRequestHeaders();
      if (!headers) return;
      const response = await fetch('http://127.0.0.1:5000/admin/clients/list', { method: 'GET', headers });
      const data = await response.json();
      if (data.result && data.data && data.data.result && Array.isArray(data.data.data)) {
        setClients(data.data.data);
      } else {
        setClients([]);
      }
    } catch (error) {
      setClients([]);
    }
  };

  // Buscar persona por cédula y autocompletar
  const handlePersonSearch = async () => {
    setPersonSearchLoading(true);
    try {
      const found = persons.find(p => p.per_identification === personSearch.trim());
      if (found) {
        setFormData(prev => ({
          ...prev,
          pat_person_id: found.per_id,
          pat_code: found.per_identification,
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

  // VALIDACIÓN MEJORADA: No permitir crear paciente si ya existe con la misma cédula o persona
  const validateForm = () => {
    const newErrors = {};
    if (!formData.pat_person_id) newErrors.pat_person_id = 'Seleccione una persona';
    if (!formData.pat_client_id) newErrors.pat_client_id = 'Seleccione un cliente';

    // Validación: No permitir crear paciente si el cliente ya está registrado como paciente
    if (
      dialogMode === 'create' &&
      patients.some(p => String(p.pat_client_id) === String(formData.pat_client_id))
    ) {
      newErrors.pat_client_id = 'Este cliente ya está registrado como paciente.';
    }

    // Validación: No permitir crear paciente si ya existe con la misma cédula
    if (
      dialogMode === 'create' &&
      formData.pat_code &&
      patients.some(p => String(p.pat_code) === String(formData.pat_code))
    ) {
      newErrors.pat_person_id = 'Ya existe un paciente registrado con esta cédula.';
    }

    // Validación: No permitir crear paciente si ya existe con la misma persona
    if (
      dialogMode === 'create' &&
      formData.pat_person_id &&
      patients.some(p => String(p.pat_person_id) === String(formData.pat_person_id))
    ) {
      newErrors.pat_person_id = 'Esta persona ya está registrada como paciente.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const savePatient = async () => {
    if (!validateForm()) {
      showSnackbar('Por favor, corrija los errores en el formulario', 'error');
      return;
    }
    setLoading(true);
    try {
      const headers = getRequestHeaders();
      if (!headers) return;
      const url = dialogMode === 'create'
        ? 'http://127.0.0.1:5000/admin/patients/add'
        : 'http://127.0.0.1:5000/admin/patients/update';
      const method = dialogMode === 'create' ? 'POST' : 'PATCH';
      let requestData = { ...formData };
      if (dialogMode === 'edit') {
        requestData.pat_id = selectedPatient.pat_id;
        requestData.user_modified = 'admin';
        delete requestData.user_created;
      }
      const response = await fetch(url, {
        method, headers, body: JSON.stringify(requestData)
      });
      const data = await response.json();
      if (response.ok && data.result) {
        showSnackbar(dialogMode === 'create' ? 'Paciente creado correctamente' : 'Paciente actualizado', 'success');
        setOpenDialog(false);
        await loadPatients();
        resetForm();
      } else {
        showSnackbar(data.message || 'Error desconocido', 'error');
      }
    } catch (error) {
      showSnackbar('Error de conexión', 'error');
    }
    setLoading(false);
  };

  const openCreateDialog = () => {
    setDialogMode('create');
    resetForm();
    setErrors({});
    setOpenDialog(true);
  };

  const openEditDialog = (patient) => {
    setDialogMode('edit');
    setSelectedPatient(patient);
    setFormData({
      pat_person_id: patient.pat_person_id || '',
      pat_client_id: patient.pat_client_id || '',
      pat_code: patient.pat_code || '',
      pat_medical_conditions: patient.pat_medical_conditions || '',
      pat_allergies: patient.pat_allergies || '',
      pat_blood_type: patient.pat_blood_type || '',
      pat_emergency_contact_name: patient.pat_emergency_contact_name || '',
      pat_emergency_contact_phone: patient.pat_emergency_contact_phone || '',
      pat_state: patient.pat_state,
      user_created: patient.user_created || 'admin'
    });
    setErrors({});
    setOpenDialog(true);
  };

  const openViewDialog = (patient) => {
    setDialogMode('view');
    setSelectedPatient(patient);
    setFormData({
      pat_person_id: patient.pat_person_id || '',
      pat_client_id: patient.pat_client_id || '',
      pat_code: patient.pat_code || '',
      pat_medical_conditions: patient.pat_medical_conditions || '',
      pat_allergies: patient.pat_allergies || '',
      pat_blood_type: patient.pat_blood_type || '',
      pat_emergency_contact_name: patient.pat_emergency_contact_name || '',
      pat_emergency_contact_phone: patient.pat_emergency_contact_phone || '',
      pat_state: patient.pat_state,
      user_created: patient.user_created || 'admin'
    });
    setErrors({});
    setOpenDialog(true);
  };

  const openDeleteConfirmation = (patient) => {
    setDeleteDialog({ open: true, patient, loading: false });
  };

  const confirmDeletePatient = async () => {
    if (!deleteDialog.patient) return;
    setDeleteDialog(prev => ({ ...prev, loading: true }));
    try {
      const headers = getRequestHeaders();
      if (!headers) {
        setDeleteDialog(prev => ({ ...prev, loading: false }));
        return;
      }
      const url = `http://127.0.0.1:5000/admin/patients/delete/${deleteDialog.patient.pat_id}/admin`;
      const response = await fetch(url, { method: 'DELETE', headers });
      let data = null;
      let textResponse = '';
      try {
        const responseText = await response.text();
        textResponse = responseText;
        if (responseText) {
          try {
            data = JSON.parse(responseText);
          } catch {
            data = { message: responseText };
          }
        }
      } catch {}
      let isSuccess = (
        (response.status >= 200 && response.status < 300) ||
        (response.status === 404 && (
          textResponse.toLowerCase().includes('eliminad') ||
          textResponse.toLowerCase().includes('no hay datos') ||
          textResponse.toLowerCase().includes('no encontrado')
        )) ||
        (data && data.result === true) ||
        (Array.isArray(data) && data[0] === true) ||
        (textResponse && (
          textResponse.toLowerCase().includes('eliminad') ||
          textResponse.toLowerCase().includes('exitoso') ||
          textResponse.toLowerCase().includes('success') ||
          textResponse.toLowerCase().includes('no hay datos') ||
          textResponse.toLowerCase().includes('no encontrado')
        ))
      );
      if (!isSuccess) {
        await loadPatients();
        const stillExists = patients.some(p => p.pat_id === deleteDialog.patient.pat_id);
        if (!stillExists) isSuccess = true;
      }
      if (isSuccess) {
        let successMessage = 'Paciente eliminado correctamente';
        const lowerMsg = (data?.message || textResponse || '').toLowerCase();
        if (
          lowerMsg.includes('eliminad') ||
          lowerMsg.includes('no hay datos') ||
          lowerMsg.includes('no encontrado') ||
          lowerMsg.includes('not found')
        ) {
        } else if (data?.message) {
          successMessage = data.message;
        } else if (Array.isArray(data) && data[1]) {
          successMessage = data[1];
        } else if (textResponse && textResponse.length > 0 && textResponse !== 'null') {
          successMessage = textResponse;
        }
        showSnackbar(successMessage, 'success');
        setDeleteDialog({ open: false, patient: null, loading: false });
        await loadPatients();
      } else {
        let errorMessage = 'Error desconocido al eliminar';
        if (data?.message) {
          errorMessage = data.message;
        } else if (Array.isArray(data) && data[1]) {
          errorMessage = data[1];
        } else if (textResponse) {
          errorMessage = textResponse;
        } else {
          switch (response.status) {
            case 404:
              errorMessage = 'Paciente no encontrado o ya eliminado';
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
        showSnackbar(`❌ Error al eliminar: ${errorMessage}`, 'error');
        setDeleteDialog(prev => ({ ...prev, loading: false }));
      }
    } catch (error) {
      showSnackbar(`❌ Error de conexión: ${error.message}`, 'error');
      setDeleteDialog(prev => ({ ...prev, loading: false }));
    }
  };

  const cancelDelete = () => setDeleteDialog({ open: false, patient: null, loading: false });

  const resetForm = () => {
    setFormData({
      pat_person_id: '',
      pat_client_id: '',
      pat_code: '',
      pat_medical_conditions: '',
      pat_allergies: '',
      pat_blood_type: '',
      pat_emergency_contact_name: '',
      pat_emergency_contact_phone: '',
      pat_state: true,
      user_created: 'admin'
    });
    setSelectedPatient(null);
    setErrors({});
    setPersonSearch('');
  };

  const showSnackbar = (message, severity) => setSnackbar({ open: true, message, severity });

   const getFilteredPatients = () => {
    let filtered = patients
      .filter((patient) => patient.pat_state) // Solo pacientes activos
      .filter((patient) => {
        const person = persons.find(p => p.per_id === patient.pat_person_id);
        const matchesSearch =
          !searchTerm ||
          patient.pat_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          person?.per_names?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          person?.per_surnames?.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesSearch;
      });
    return filtered;
  };

  const getPaginatedPatients = () => {
    const filtered = getFilteredPatients();
    const startIndex = page * rowsPerPage;
    return filtered.slice(startIndex, startIndex + rowsPerPage);
  };

  const getPersonName = (personId) => {
    const person = persons.find(p => p.per_id === personId);
    return person ? `${person.per_names} ${person.per_surnames}` : 'No asignado';
  };

  const getClientName = (clientId) => {
    const client = clients.find(c => c.cli_id === clientId);
    return client ? client.cli_name : clientId;
  };

  // Filtrar personas que ya son pacientes para el select
const availablePersons = dialogMode !== 'create'
  ? persons
  : persons.filter(person =>
      !patients.some(p => String(p.pat_person_id) === String(person.per_id))
    );

// Filtrar clientes que ya son pacientes para el select
const availableClients = dialogMode !== 'create'
  ? clients
  : clients.filter(client =>
      !patients.some(p => String(p.pat_client_id) === String(client.cli_id))
    );

  return (
    <PageContainer title="Gestión de Pacientes" description="Administración de pacientes del Centro Médico CERAGEN">
      <Breadcrumb title="Gestión de Pacientes" items={BCrumb} />
      <Paper sx={{ p: 3 }}>
        <Box sx={{ mb: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
            <Box>
              <Typography variant="h4" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                <IconUsers size={28} />
                Gestión de Pacientes
              </Typography>
              <Typography variant="subtitle1" color="textSecondary">
                Administra los pacientes registrados en el Centro Médico CERAGEN
              </Typography>
            </Box>
            <Stack direction="row" spacing={2}>
              <Tooltip title="Actualizar datos">
                <span>
                  <IconButton onClick={loadInitialData} disabled={loading} color="primary">
                    <IconRefresh />
                  </IconButton>
                </span>
              </Tooltip>
              <Button variant="contained" startIcon={<IconPlus />} onClick={openCreateDialog} disabled={loading}>
                Nuevo Paciente
              </Button>
            </Stack>
          </Stack>
        </Box>
        {loading && (
          <Box sx={{ mb: 2 }}>
            <LinearProgress />
            <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
              Cargando datos del sistema...
            </Typography>
          </Box>
        )}
        <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Buscar por nombre o cédula..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <IconSearch size={20} style={{ marginRight: 8 }} />,
                }}
                variant="outlined"
                size="small"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Stack direction="row" spacing={1}>
                <Tooltip title="Limpiar filtros">
                  <span>
                    <IconButton onClick={() => setSearchTerm('')} size="small">
                      <IconFilter />
                    </IconButton>
                  </span>
                </Tooltip>
                <Tooltip title="Exportar datos">
                  <span>
                    <IconButton size="small" disabled>
                      <IconDownload />
                    </IconButton>
                  </span>
                </Tooltip>
              </Stack>
            </Grid>
          </Grid>
        </Paper>
        <TableContainer>
          <Table aria-label="tabla de pacientes" sx={{ whiteSpace: 'nowrap', tableLayout: 'fixed' }}>
            <TableHead>
              <TableRow>
                <TableCell><Typography variant="h6">Paciente</Typography></TableCell>
                <TableCell><Typography variant="h6">Cédula</Typography></TableCell>
                <TableCell><Typography variant="h6">Cliente</Typography></TableCell>
                <TableCell><Typography variant="h6">Contacto Emergencia</Typography></TableCell>
                <TableCell><Typography variant="h6">Estado</Typography></TableCell>
                <TableCell align="center"><Typography variant="h6">Acciones</Typography></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    <CircularProgress />
                    <Typography variant="body2" sx={{ mt: 2 }}>
                      Cargando pacientes...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : getPaginatedPatients().length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    <Typography variant="body2" color="textSecondary">
                      {searchTerm
                        ? 'No se encontraron pacientes que coincidan con la búsqueda'
                        : 'No hay pacientes registrados'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                getPaginatedPatients().map((patient) => (
                  <TableRow key={patient.pat_id} hover>
                    <TableCell>
                      <Stack direction="row" spacing={2} alignItems="center">
                        <Avatar sx={{ bgcolor: (theme) => theme.palette.primary.main, width: 35, height: 35 }}>
                          {getPersonName(patient.pat_person_id).charAt(0).toUpperCase()}
                        </Avatar>
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography variant="h6" fontWeight="600" noWrap>
                            {getPersonName(patient.pat_person_id)}
                          </Typography>
                          <Typography color="textSecondary" variant="caption">
                            ID: {patient.pat_id}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="600" noWrap>
                        {patient.pat_code || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{getClientName(patient.pat_client_id)}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{patient.pat_emergency_contact_name || '-'}</Typography>
                      <Typography variant="caption">{patient.pat_emergency_contact_phone || ''}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        sx={{
                          bgcolor: patient.pat_state
                            ? (theme) => theme.palette.success.light
                            : (theme) => theme.palette.error.light,
                          color: patient.pat_state
                            ? (theme) => theme.palette.success.main
                            : (theme) => theme.palette.error.main,
                          borderRadius: '8px',
                        }}
                        size="small"
                        label={patient.pat_state ? 'Activo' : 'Inactivo'}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Stack direction="row" spacing={0.5} justifyContent="center">
                        <Tooltip title="Ver detalles">
                          <span>
                            <IconButton size="small" onClick={() => openViewDialog(patient)} color="info">
                              <IconEye size={16} />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Tooltip title="Editar paciente">
                          <span>
                            <IconButton size="small" onClick={() => openEditDialog(patient)} color="primary">
                              <IconEdit size={16} />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Tooltip title="Eliminar paciente">
                          <span>
                            <IconButton size="small" onClick={() => openDeleteConfirmation(patient)} color="error" disabled={loading}>
                              <IconTrash size={16} />
                            </IconButton>
                          </span>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        {!loading && getFilteredPatients().length > 0 && (
          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={getFilteredPatients().length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(e, newPage) => setPage(newPage)}
            onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
            labelRowsPerPage="Filas por página:"
            labelDisplayedRows={({ from, to, count }) =>
              `${from}-${to} de ${count !== -1 ? count : `más de ${to}`}`
            }
          />
        )}
      </Paper>
      {/* Diálogo para crear/editar/ver paciente */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth TransitionComponent={Transition}>
        <DialogTitle>
          <Stack direction="row" alignItems="center" spacing={1}>
            {dialogMode === 'create' ? <IconPlus /> : dialogMode === 'edit' ? <IconEdit /> : <IconEye />}
            <Typography variant="h6">
              {dialogMode === 'create'
                ? 'Crear Nuevo Paciente'
                : dialogMode === 'edit'
                ? 'Editar Paciente'
                : 'Ver Paciente'}
            </Typography>
          </Stack>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            {/* Buscar persona por cédula */}
            <Grid item xs={12} md={8}>
              <CustomFormLabel htmlFor="person_search">
                <Stack direction="row" alignItems="center" spacing={1}>
                  <IconId size={16} />
                  <span>Buscar Persona por Cédula</span>
                </Stack>
              </CustomFormLabel>
              <Stack direction="row" spacing={1}>
                <CustomTextField
                  id="person_search"
                  fullWidth
                  value={personSearch}
                  onChange={e => setPersonSearch(e.target.value)}
                  placeholder="Ingrese cédula y presione Buscar"
                  disabled={dialogMode === 'view'}
                />
                <Button
                  variant="outlined"
                  onClick={handlePersonSearch}
                  disabled={dialogMode === 'view' || !personSearch}
                  startIcon={personSearchLoading ? <CircularProgress size={16} /> : <IconSearch />}
                >
                  Buscar
                </Button>
              </Stack>
            </Grid>
            {/* Persona seleccionada */}
            <Grid item xs={12} md={4}>
  <CustomFormLabel htmlFor="pat_person_id">Persona *</CustomFormLabel>
  <FormControl fullWidth error={!!errors.pat_person_id}>
    <Select
      value={formData.pat_person_id}
      onChange={e => {
        const selectedPerson = persons.find(p => String(p.per_id) === String(e.target.value));
        setFormData({
          ...formData,
          pat_person_id: e.target.value,
          pat_code: selectedPerson ? selectedPerson.per_identification : ''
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
    {errors.pat_person_id && (
      <Typography variant="caption" color="error" sx={{ mt: 1 }}>
        {errors.pat_person_id}
      </Typography>
    )}
  </FormControl>
</Grid>


<Grid item xs={12} md={6}>
  <CustomFormLabel htmlFor="pat_client_id">Cliente *</CustomFormLabel>
  <FormControl fullWidth error={!!errors.pat_client_id}>
    <Select
      id="pat_client_id"
      value={formData.pat_client_id}
      onChange={e => setFormData({ ...formData, pat_client_id: e.target.value })}
      disabled={dialogMode === 'view'}
      displayEmpty
    >
      <MenuItem value="">
        <em>Seleccionar cliente</em>
      </MenuItem>
      {availableClients.map(client => (
        <MenuItem key={client.cli_id} value={client.cli_id}>
          {client.cli_name} ({client.cli_id})
        </MenuItem>
      ))}
    </Select>
    {errors.pat_client_id && (
      <Typography variant="caption" color="error" sx={{ mt: 1 }}>
        {errors.pat_client_id}
      </Typography>
    )}
  </FormControl>
</Grid>
            {/* Código paciente */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="pat_code">Cédula</CustomFormLabel>
              <CustomTextField
                id="pat_code"
                fullWidth
                value={formData.pat_code}
                onChange={e => setFormData({ ...formData, pat_code: e.target.value })}
                disabled={dialogMode === 'view'}
              />
            </Grid>
            {/* Condiciones médicas */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="pat_medical_conditions">Condiciones Médicas</CustomFormLabel>
              <CustomTextField
                id="pat_medical_conditions"
                fullWidth
                value={formData.pat_medical_conditions}
                onChange={e => setFormData({ ...formData, pat_medical_conditions: e.target.value })}
                disabled={dialogMode === 'view'}
              />
            </Grid>
            {/* Alergias */}
           <Grid item xs={12} md={6}>
  <CustomFormLabel htmlFor="pat_allergies">Alergias</CustomFormLabel>
  <FormControl fullWidth>
    <Select
      id="pat_allergies"
      multiple
      value={formData.pat_allergies ? formData.pat_allergies.split(',') : []}
      onChange={(e) => {
        const selected = e.target.value;
        setFormData({ ...formData, pat_allergies: selected.join(',') });
      }}
      disabled={dialogMode === 'view'}
      renderValue={(selected) =>
        allergies
          .filter((a) => selected.includes(a.al_name))
          .map((a) => a.al_name)
          .join(', ')
      }
    >
      {allergies.map((allergy) => (
        <MenuItem key={allergy.al_id} value={allergy.al_name}>
          {allergy.al_name}
        </MenuItem>
      ))}
    </Select>
  </FormControl>
</Grid>


            {/* Tipo de sangre */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="pat_blood_type">Tipo de Sangre</CustomFormLabel>
              <CustomTextField
                id="pat_blood_type"
                fullWidth
                value={formData.pat_blood_type}
                onChange={e => setFormData({ ...formData, pat_blood_type: e.target.value })}
                disabled={dialogMode === 'view'}
              />
            </Grid>
            {/* Contacto de emergencia */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="pat_emergency_contact_name">Contacto Emergencia</CustomFormLabel>
              <CustomTextField
                id="pat_emergency_contact_name"
                fullWidth
                value={formData.pat_emergency_contact_name}
                onChange={e => setFormData({ ...formData, pat_emergency_contact_name: e.target.value })}
                disabled={dialogMode === 'view'}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="pat_emergency_contact_phone">Teléfono Emergencia</CustomFormLabel>
              <CustomTextField
                id="pat_emergency_contact_phone"
                fullWidth
                value={formData.pat_emergency_contact_phone}
                onChange={e => setFormData({ ...formData, pat_emergency_contact_phone: e.target.value })}
                disabled={dialogMode === 'view'}
              />
            </Grid>
            {/* Estado */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="pat_state">Estado</CustomFormLabel>
              <FormControl fullWidth>
                <Select
                  value={formData.pat_state}
                  onChange={e => setFormData({ ...formData, pat_state: e.target.value })}
                  disabled={dialogMode === 'view'}
                >
                  <MenuItem value={true}>Activo</MenuItem>
                  <MenuItem value={false}>Inactivo</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <CustomOutlinedButton onClick={() => setOpenDialog(false)}>
            {dialogMode === 'view' ? 'Cerrar' : 'Cancelar'}
          </CustomOutlinedButton>
          {dialogMode !== 'view' && (
            <Button
              variant="contained"
              onClick={savePatient}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={16} /> : dialogMode === 'create' ? <IconPlus /> : <IconCheck />}
            >
              {loading
                ? 'Guardando...'
                : dialogMode === 'create'
                ? 'Crear Paciente'
                : 'Guardar Cambios'}
            </Button>
          )}
        </DialogActions>
      </Dialog>
      {/* Diálogo de confirmación de eliminación */}
      <Dialog open={deleteDialog.open} onClose={cancelDelete} maxWidth="sm" fullWidth TransitionComponent={Transition}>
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
            {deleteDialog.patient && (
              <>
                ¿Está seguro de que desea eliminar al paciente{' '}
                <strong>
                  {getPersonName(deleteDialog.patient.pat_person_id)}
                </strong>
                ?
                <br />
                <br />
                <Alert severity="warning" sx={{ mt: 2 }}>
                  <Typography variant="body2">
                    <strong>⚠️ Advertencia:</strong>
                    <br />
                    Esta acción marcará al paciente como inactivo. Los datos se conservarán en el sistema pero el paciente no aparecerá en las listas principales.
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
            onClick={confirmDeletePatient}
            disabled={deleteDialog.loading}
            startIcon={deleteDialog.loading ? <CircularProgress size={16} /> : <IconTrash />}
          >
            {deleteDialog.loading ? 'Eliminando...' : 'Eliminar Paciente'}
          </Button>
        </DialogActions>
      </Dialog>
      {/* Snackbar para mensajes */}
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

export default PatientManagement;