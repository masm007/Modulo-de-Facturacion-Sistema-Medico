import React, { useState, useEffect } from 'react';
import {
  Typography, Box, Table, TableBody, TableCell, TableHead, TableRow, Paper,
  TableContainer, Stack, Button, IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  Grid, Alert, Snackbar, TextField, CircularProgress, Tooltip, FormControl, Select,
  MenuItem, DialogContentText, Slide, LinearProgress, TablePagination
} from '@mui/material';
import {
  IconPlus, IconEdit, IconTrash, IconEye, IconSearch, IconRefresh, IconCheck, IconExclamationMark
} from '@tabler/icons';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from '../../components/container/PageContainer';
import CustomTextField from '../../components/forms/theme-elements/CustomTextField';
import CustomOutlinedButton from '../../components/forms/theme-elements/CustomOutlinedButton';
import CustomFormLabel from '../../components/forms/theme-elements/CustomFormLabel';

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const PatientMedicalHistoryManagement = () => {
  const [histories, setHistories] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState('create');
  const [selectedHistory, setSelectedHistory] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, history: null, loading: false });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [formData, setFormData] = useState({
    hist_patient_id: '',
    hist_primary_complaint: '',
    hist_onset_date: '',
    hist_related_trauma: false,
    hist_current_treatment: '',
    hist_notes: '',
    user_created: 'admin'
  });
  const [errors, setErrors] = useState({});

  const BCrumb = [
    { to: '/', title: 'Inicio' },
    { to: '/admin', title: 'Administración' },
    { title: 'Historial Médico' },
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
    await Promise.all([loadHistories(), loadPatients()]);
    setLoading(false);
  };

  const loadHistories = async () => {
    try {
      const headers = getRequestHeaders();
      if (!headers) return;
      const response = await fetch('http://127.0.0.1:5000/admin/patient-medical-history/list', { method: 'GET', headers });
      const data = await response.json();
      console.log('Respuesta de /admin/patient-medical-history/list:', data);
      if (data.result && Array.isArray(data.data)) {
        setHistories(data.data);
      } else if (data.result && data.data && Array.isArray(data.data.data)) {
        setHistories(data.data.data);
      } else {
        setHistories([]);
        showSnackbar('No se encontraron historiales médicos', 'warning');
        console.warn('Estructura inesperada en historiales:', data);
      }
    } catch (error) {
      setHistories([]);
      showSnackbar('Error al cargar historiales médicos', 'error');
      console.error('Error al cargar historiales médicos:', error);
    }
  };

  const loadPatients = async () => {
    try {
      const headers = getRequestHeaders();
      if (!headers) return;
      const response = await fetch('http://127.0.0.1:5000/admin/patients/list', { method: 'GET', headers });
      const data = await response.json();
      console.log('Respuesta de /admin/patients/list (para historial):', data);
      if (data.result && Array.isArray(data.data)) {
        setPatients(data.data);
      } else if (data.result && data.data && Array.isArray(data.data.data)) {
        setPatients(data.data.data);
      } else {
        setPatients([]);
      }
    } catch (error) {
      setPatients([]);
      console.error('Error al cargar pacientes para historial:', error);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.hist_patient_id) newErrors.hist_patient_id = 'Seleccione un paciente';
    // Validar que el paciente no tenga historial si es creación
    if (
      dialogMode === 'create' &&
      histories.some(h => h.hist_patient_id === formData.hist_patient_id)
    ) {
      newErrors.hist_patient_id = 'Este paciente ya tiene un historial médico registrado';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const saveHistory = async () => {
    if (!validateForm()) {
      showSnackbar('Por favor, corrija los errores en el formulario', 'error');
      return;
    }
    setLoading(true);
    try {
      const headers = getRequestHeaders();
      if (!headers) return;
      const url = dialogMode === 'create'
        ? 'http://127.0.0.1:5000/admin/patient-medical-history/add'
        : 'http://127.0.0.1:5000/admin/patient-medical-history/update';
      const method = dialogMode === 'create' ? 'POST' : 'PATCH';
      let requestData = { ...formData };
      if (dialogMode === 'edit') {
        requestData.hist_id = selectedHistory.hist_id;
        requestData.user_modified = 'admin';
        delete requestData.user_created;
      }
      console.log('Enviando datos historial:', requestData);
      const response = await fetch(url, {
        method, headers, body: JSON.stringify(requestData)
      });
      const data = await response.json();
      console.log('Respuesta saveHistory:', data);
      if (response.ok && data.result) {
        showSnackbar(dialogMode === 'create' ? 'Historial creado correctamente' : 'Historial actualizado', 'success');
        setOpenDialog(false);
        await loadHistories();
        resetForm();
      } else {
        showSnackbar(data.message || 'Error desconocido', 'error');
      }
    } catch (error) {
      showSnackbar('Error de conexión', 'error');
      console.error('Error en saveHistory:', error);
    }
    setLoading(false);
  };

  const openCreateDialog = () => {
    setDialogMode('create');
    resetForm();
    setErrors({});
    setOpenDialog(true);
  };

  const openEditDialog = (history) => {
    setDialogMode('edit');
    setSelectedHistory(history);
    setFormData({
      hist_patient_id: history.hist_patient_id || '',
      hist_primary_complaint: history.hist_primary_complaint || '',
      hist_onset_date: history.hist_onset_date || '',
      hist_related_trauma: history.hist_related_trauma || false,
      hist_current_treatment: history.hist_current_treatment || '',
      hist_notes: history.hist_notes || '',
      user_created: history.user_created || 'admin'
    });
    setErrors({});
    setOpenDialog(true);
  };

  const openViewDialog = (history) => {
    setDialogMode('view');
    setSelectedHistory(history);
    setFormData({
      hist_patient_id: history.hist_patient_id || '',
      hist_primary_complaint: history.hist_primary_complaint || '',
      hist_onset_date: history.hist_onset_date || '',
      hist_related_trauma: history.hist_related_trauma || false,
      hist_current_treatment: history.hist_current_treatment || '',
      hist_notes: history.hist_notes || '',
      user_created: history.user_created || 'admin'
    });
    setErrors({});
    setOpenDialog(true);
  };

  const openDeleteConfirmation = (history) => {
    setDeleteDialog({ open: true, history, loading: false });
  };

  const confirmDeleteHistory = async () => {
    if (!deleteDialog.history) return;
    setDeleteDialog(prev => ({ ...prev, loading: true }));
    try {
      const headers = getRequestHeaders();
      if (!headers) {
        setDeleteDialog(prev => ({ ...prev, loading: false }));
        return;
      }
      const url = `http://127.0.0.1:5000/admin/patient-medical-history/delete/${deleteDialog.history.hist_id}/admin`;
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
        await loadHistories();
        const stillExists = histories.some(h => h.hist_id === deleteDialog.history.hist_id);
        if (!stillExists) isSuccess = true;
      }
      if (isSuccess) {
        let successMessage = 'Historial eliminado correctamente';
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
        setDeleteDialog({ open: false, history: null, loading: false });
        await loadHistories();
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
              errorMessage = 'Historial no encontrado o ya eliminado';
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
      console.error('Error en confirmDeleteHistory:', error);
    }
  };

  const cancelDelete = () => setDeleteDialog({ open: false, history: null, loading: false });

  const resetForm = () => {
    setFormData({
      hist_patient_id: '',
      hist_primary_complaint: '',
      hist_onset_date: '',
      hist_related_trauma: false,
      hist_current_treatment: '',
      hist_notes: '',
      user_created: 'admin'
    });
    setSelectedHistory(null);
    setErrors({});
  };

  const showSnackbar = (message, severity) => setSnackbar({ open: true, message, severity });

  const getFilteredHistories = () => {
    let filtered = histories.filter((history) => {
      const patient = patients.find(p => p.pat_id === history.hist_patient_id);
      const matchesSearch =
        !searchTerm ||
        history.hist_primary_complaint?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient?.pat_code?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });
    return filtered;
  };

  const getPaginatedHistories = () => {
    const filtered = getFilteredHistories();
    const startIndex = page * rowsPerPage;
    return filtered.slice(startIndex, startIndex + rowsPerPage);
  };

  const getPatientName = (patId) => {
    const patient = patients.find(p => p.pat_id === patId);
    return patient ? `Paciente #${patient.pat_id} (${patient.pat_code || ''})` : patId;
  };

  return (
    <PageContainer title="Historial Médico" description="Administración de historiales médicos de pacientes">
      <Breadcrumb title="Historial Médico" items={BCrumb} />
      <Paper sx={{ p: 3 }}>
        <Box sx={{ mb: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
            <Box>
              <Typography variant="h4" sx={{ mb: 1 }}>
                Historial Médico de Pacientes
              </Typography>
              <Typography variant="subtitle1" color="textSecondary">
                Administra los historiales médicos registrados en el sistema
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
                Nuevo Historial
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
                placeholder="Buscar por queja principal o código paciente..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <IconSearch size={20} style={{ marginRight: 8 }} />,
                }}
                variant="outlined"
                size="small"
              />
            </Grid>
          </Grid>
        </Paper>
        <TableContainer>
          <Table aria-label="tabla de historiales médicos" sx={{ whiteSpace: 'nowrap', tableLayout: 'fixed' }}>
            <TableHead>
              <TableRow>
                <TableCell><Typography variant="h6">Paciente</Typography></TableCell>
                <TableCell><Typography variant="h6">Queja Principal</Typography></TableCell>
                <TableCell><Typography variant="h6">Fecha de Inicio</Typography></TableCell>
                <TableCell><Typography variant="h6">Trauma Relacionado</Typography></TableCell>
                <TableCell><Typography variant="h6">Tratamiento Actual</Typography></TableCell>
                <TableCell align="center"><Typography variant="h6">Acciones</Typography></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    <CircularProgress />
                    <Typography variant="body2" sx={{ mt: 2 }}>
                      Cargando historiales médicos...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : getPaginatedHistories().length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    <Typography variant="body2" color="textSecondary">
                      {searchTerm
                        ? 'No se encontraron historiales que coincidan con la búsqueda'
                        : 'No hay historiales registrados'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                getPaginatedHistories().map((history) => (
                  <TableRow key={history.hist_id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight="600" noWrap>
                        {getPatientName(history.hist_patient_id)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" noWrap>
                        {history.hist_primary_complaint || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" noWrap>
                        {history.hist_onset_date ? String(history.hist_onset_date).substring(0, 10) : '-'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color={history.hist_related_trauma ? 'success.main' : 'textSecondary'}>
                        {history.hist_related_trauma ? 'Sí' : 'No'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" noWrap>
                        {history.hist_current_treatment || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Stack direction="row" spacing={0.5} justifyContent="center">
                        <Tooltip title="Ver detalles">
                          <span>
                            <IconButton size="small" onClick={() => openViewDialog(history)} color="info">
                              <IconEye size={16} />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Tooltip title="Editar historial">
                          <span>
                            <IconButton size="small" onClick={() => openEditDialog(history)} color="primary">
                              <IconEdit size={16} />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Tooltip title="Eliminar historial">
                          <span>
                            <IconButton size="small" onClick={() => openDeleteConfirmation(history)} color="error" disabled={loading}>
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
        {!loading && getFilteredHistories().length > 0 && (
          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={getFilteredHistories().length}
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
      {/* Diálogo para crear/editar/ver historial */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth TransitionComponent={Transition}>
        <DialogTitle>
          <Stack direction="row" alignItems="center" spacing={1}>
            {dialogMode === 'create' ? <IconPlus /> : dialogMode === 'edit' ? <IconEdit /> : <IconEye />}
            <Typography variant="h6">
              {dialogMode === 'create'
                ? 'Crear Nuevo Historial'
                : dialogMode === 'edit'
                ? 'Editar Historial'
                : 'Ver Historial'}
            </Typography>
          </Stack>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            {/* Paciente */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="hist_patient_id">Paciente *</CustomFormLabel>
              <FormControl fullWidth error={!!errors.hist_patient_id}>
                <Select
                  id="hist_patient_id"
                  value={formData.hist_patient_id}
                  onChange={e => setFormData({ ...formData, hist_patient_id: e.target.value })}
                  disabled={dialogMode === 'view'}
                  displayEmpty
                >
                  <MenuItem value="">
                    <em>Seleccionar paciente</em>
                  </MenuItem>
                  {patients
                    .filter(patient =>
                      dialogMode !== 'create'
                        ? true
                        : !histories.some(h => h.hist_patient_id === patient.pat_id)
                    )
                    .map(patient => (
                      <MenuItem key={patient.pat_id} value={patient.pat_id}>
                        {getPatientName(patient.pat_id)}
                      </MenuItem>
                    ))}
                </Select>
                {errors.hist_patient_id && (
                  <Typography variant="caption" color="error" sx={{ mt: 1 }}>
                    {errors.hist_patient_id}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            {/* Queja principal */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="hist_primary_complaint">Queja Principal</CustomFormLabel>
              <CustomTextField
                id="hist_primary_complaint"
                fullWidth
                value={formData.hist_primary_complaint}
                onChange={e => setFormData({ ...formData, hist_primary_complaint: e.target.value })}
                disabled={dialogMode === 'view'}
              />
            </Grid>
            {/* Fecha de inicio */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="hist_onset_date">Fecha de Inicio</CustomFormLabel>
              <CustomTextField
                id="hist_onset_date"
                type="date"
                fullWidth
                value={formData.hist_onset_date ? String(formData.hist_onset_date).substring(0, 10) : ''}
                onChange={e => setFormData({ ...formData, hist_onset_date: e.target.value })}
                disabled={dialogMode === 'view'}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            {/* Trauma relacionado */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="hist_related_trauma">¿Trauma Relacionado?</CustomFormLabel>
              <FormControl fullWidth>
                <Select
                  id="hist_related_trauma"
                  value={formData.hist_related_trauma}
                  onChange={e => setFormData({ ...formData, hist_related_trauma: e.target.value === 'true' || e.target.value === true })}
                  disabled={dialogMode === 'view'}
                >
                  <MenuItem value={true}>Sí</MenuItem>
                  <MenuItem value={false}>No</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            {/* Tratamiento actual */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="hist_current_treatment">Tratamiento Actual</CustomFormLabel>
              <CustomTextField
                id="hist_current_treatment"
                fullWidth
                value={formData.hist_current_treatment}
                onChange={e => setFormData({ ...formData, hist_current_treatment: e.target.value })}
                disabled={dialogMode === 'view'}
              />
            </Grid>
            {/* Notas */}
            <Grid item xs={12} md={6}>
              <CustomFormLabel htmlFor="hist_notes">Notas</CustomFormLabel>
              <CustomTextField
                id="hist_notes"
                fullWidth
                multiline
                minRows={5}
                value={formData.hist_notes}
                onChange={e => setFormData({ ...formData, hist_notes: e.target.value })}
                disabled={dialogMode === 'view'}
              />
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
              onClick={saveHistory}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={16} /> : dialogMode === 'create' ? <IconPlus /> : <IconCheck />}
            >
              {loading
                ? 'Guardando...'
                : dialogMode === 'create'
                ? 'Crear Historial'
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
            {deleteDialog.history && (
              <>
                ¿Está seguro de que desea eliminar el historial médico de{' '}
                <strong>
                  {getPatientName(deleteDialog.history.hist_patient_id)}
                </strong>
                ?
                <br />
                <br />
                <Alert severity="warning" sx={{ mt: 2 }}>
                  <Typography variant="body2">
                    <strong>⚠️ Advertencia:</strong>
                    <br />
                    Esta acción eliminará el historial de la base de datos de forma permanente.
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
            onClick={confirmDeleteHistory}
            disabled={deleteDialog.loading}
            startIcon={deleteDialog.loading ? <CircularProgress size={16} /> : <IconTrash />}
          >
            {deleteDialog.loading ? 'Eliminando...' : 'Eliminar Historial'}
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

export default PatientMedicalHistoryManagement;