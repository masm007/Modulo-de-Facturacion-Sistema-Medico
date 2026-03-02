import React, { useState, useEffect } from 'react';
import {
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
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
  Slide,
  LinearProgress,
  TablePagination,
  Card,
  CardContent,
  Chip,
} from '@mui/material';

import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconEye,
  IconSearch,
  IconRefresh,
  IconCheck,
  IconExclamationMark,
  IconReportMedical,
} from '@tabler/icons';

import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from '../../components/container/PageContainer';
import CustomTextField from '../../components/forms/theme-elements/CustomTextField';
import CustomOutlinedButton from '../../components/forms/theme-elements/CustomOutlinedButton';
import CustomFormLabel from '../../components/forms/theme-elements/CustomFormLabel';

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const TherapiesManagement = () => {
  // Estados
  const [therapies, setTherapies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Diálogo
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState('create');
  const [selectedTherapy, setSelectedTherapy] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, therapy: null, loading: false });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  // Formulario
  const [formData, setFormData] = useState({
    tht_name: '',
    tht_description: '',
  });
  const [errors, setErrors] = useState({});

  // Breadcrumb
  const BCrumb = [
    { to: '/', title: 'Inicio' },
    { to: '/admin', title: 'Administración' },
    { title: 'Gestión de Terapias' },
  ];

  // Token y headers
  const getAuthToken = () => {
    const token = localStorage.getItem('token');
    if (!token) {
      showSnackbar('Error: No hay token de autenticación. Inicie sesión nuevamente.', 'error');
      return null;
    }
    return token;
  };

  const getRequestHeaders = () => {
    const token = getAuthToken();
    if (!token) return null;
    return {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      tokenapp: token,
    };
  };

  // Cargar terapias
  useEffect(() => {
    loadTherapies();
  }, []);

  const loadTherapies = async () => {
    setLoading(true);
    try {
      const headers = getRequestHeaders();
      if (!headers) return;
      const response = await fetch('http://127.0.0.1:5000/admin/therapy-type/list', {
        method: 'GET',
        headers,
      });
      const data = await response.json();
      if (data.result && data.data && data.data.result && Array.isArray(data.data.data)) {
        setTherapies(data.data.data);
      } else {
        setTherapies([]);
        showSnackbar('No se encontraron terapias', 'warning');
      }
    } catch (error) {
      setTherapies([]);
      showSnackbar('Error al cargar terapias', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Validación
  const validateForm = () => {
    const newErrors = {};
    if (!formData.tht_name.trim()) newErrors.tht_name = 'El nombre es requerido';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Guardar terapia
  const saveTherapy = async () => {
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
          ? 'http://127.0.0.1:5000/admin/therapy-type/add'
          : 'http://127.0.0.1:5000/admin/therapy-type/update';
      const method = dialogMode === 'create' ? 'POST' : 'PATCH';
      let requestData = {
        tht_name: formData.tht_name.trim(),
        tht_description: formData.tht_description.trim(),
        user_process: 'admin',
      };
      if (dialogMode === 'edit') {
        requestData.tht_id = selectedTherapy.tht_id;
      }
      const response = await fetch(url, {
        method,
        headers,
        body: JSON.stringify(requestData),
      });
      const data = await response.json();
      if (response.ok && data.result) {
        showSnackbar(
          dialogMode === 'create'
            ? '✅ Terapia creada correctamente'
            : '✅ Terapia actualizada correctamente',
          'success'
        );
        setOpenDialog(false);
        await loadTherapies();
        resetForm();
      } else {
        showSnackbar(data.message || 'Error al guardar terapia', 'error');
      }
    } catch (error) {
      showSnackbar('Error de conexión', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Eliminar terapia
const confirmDeleteTherapy = async () => {
  if (!deleteDialog.therapy) return;

  setDeleteDialog((prev) => ({ ...prev, loading: true }));

  try {
    const headers = getRequestHeaders();
    if (!headers) {
      setDeleteDialog((prev) => ({ ...prev, loading: false }));
      return;
    }

    const url = `http://127.0.0.1:5000/admin/therapy-type/delete/${deleteDialog.therapy.tht_id}/admin`;
    const response = await fetch(url, {
      method: 'DELETE',
      headers: headers,
    });

    const responseText = await response.text();
    let data = null;

    try {
      data = JSON.parse(responseText);
    } catch {
      data = { message: responseText };
    }

    const lowerText = responseText.toLowerCase();

    const isSuccess =
      response.ok ||
      response.status === 404 ||
      (data?.result === true) ||
      (Array.isArray(data) && data[0] === true) ||
      lowerText.includes('eliminad') ||
      lowerText.includes('success') ||
      lowerText.includes('exitoso') ||
      lowerText.includes('no hay datos');

    if (isSuccess) {
      let successMessage = '✅ Terapia eliminada correctamente';

      // Forzar mensaje amigable si viene "no encontrado", "no hay datos", etc.
      if (
        !lowerText.includes('no encontrado') &&
        !lowerText.includes('no hay datos') &&
        data?.message &&
        data.message.toLowerCase() !== 'null'
      ) {
        successMessage = data.message;
      }

      showSnackbar(successMessage, 'success');

      setDeleteDialog({ open: false, therapy: null, loading: false });

      // ✅ Actualiza la tabla
      await loadTherapies();
    } else {
      let errorMessage = 'Error desconocido al eliminar';

      if (data?.message) {
        errorMessage = data.message;
      } else if (Array.isArray(data) && data[1]) {
        errorMessage = data[1];
      } else if (responseText) {
        errorMessage = responseText;
      } else {
        switch (response.status) {
          case 404:
            errorMessage = 'Terapia no encontrada o ya eliminada';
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
      setDeleteDialog((prev) => ({ ...prev, loading: false }));
    }
  } catch (error) {
    showSnackbar(`❌ Error de conexión: ${error.message}`, 'error');
    setDeleteDialog((prev) => ({ ...prev, loading: false }));
  }
};

  // Reset form
  const resetForm = () => {
    setFormData({
      tht_name: '',
      tht_description: '',
    });
    setSelectedTherapy(null);
    setErrors({});
  };

  // Snackbar
  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  // Filtros y paginación
  const filteredTherapies = therapies.filter((therapy) =>
    therapy.tht_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const paginatedTherapies = filteredTherapies.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <PageContainer title="Gestión de Terapias" description="Administración de terapias">
      <Breadcrumb title="Gestión de Terapias" items={BCrumb} />
      <Paper sx={{ p: 3 }}>
        <Box sx={{ mb: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
            <Box>
              <Typography variant="h4" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                <IconReportMedical size={28} />
                Gestión de Terapias
              </Typography>
              <Typography variant="subtitle1" color="textSecondary">
                Administra las terapias del centro médico
              </Typography>
            </Box>
            <Stack direction="row" spacing={2}>
              <Tooltip title="Actualizar datos">
                <IconButton onClick={loadTherapies} disabled={loading} color="primary">
                  <IconRefresh />
                </IconButton>
              </Tooltip>
              <Button
                variant="contained"
                startIcon={<IconPlus />}
                onClick={() => {
                  setDialogMode('create');
                  resetForm();
                  setOpenDialog(true);
                }}
                disabled={loading}
              >
                Nueva Terapia
              </Button>
            </Stack>
          </Stack>
        </Box>

        {loading && (
          <Box sx={{ mb: 2 }}>
            <LinearProgress />
            <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
              Cargando datos...
            </Typography>
          </Box>
        )}

        <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Buscar por nombre de terapia..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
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
          <Table aria-label="tabla de terapias" sx={{ whiteSpace: 'nowrap', tableLayout: 'fixed' }}>
            <TableHead>
              <TableRow>
                <TableCell><Typography variant="h6">Nombre</Typography></TableCell>
                <TableCell><Typography variant="h6">Descripción</Typography></TableCell>
                <TableCell><Typography variant="h6">Estado</Typography></TableCell>
                <TableCell align="center"><Typography variant="h6">Acciones</Typography></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                    <CircularProgress />
                    <Typography variant="body2" sx={{ mt: 2 }}>Cargando terapias...</Typography>
                  </TableCell>
                </TableRow>
              ) : paginatedTherapies.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                    <Typography variant="body2" color="textSecondary">
                      {searchTerm ? 'No se encontraron terapias' : 'No hay terapias registradas'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedTherapies.map((therapy) => (
                  <TableRow key={therapy.tht_id} hover>
                    <TableCell>{therapy.tht_name}</TableCell>
                    <TableCell>{therapy.tht_description}</TableCell>
                    <TableCell>
                      <Chip
                        label={therapy.tht_state ? 'Activo' : 'Inactivo'}
                        color={therapy.tht_state ? 'success' : 'error'}
                        size="small"
                        sx={{ borderRadius: '8px' }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Stack direction="row" spacing={0.5} justifyContent="center">
                        <Tooltip title="Ver detalles">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setDialogMode('view');
                              setSelectedTherapy(therapy);
                              setFormData({
                                tht_name: therapy.tht_name,
                                tht_description: therapy.tht_description,
                              });
                              setOpenDialog(true);
                            }}
                            color="info"
                          >
                            <IconEye size={16} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Editar terapia">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setDialogMode('edit');
                              setSelectedTherapy(therapy);
                              setFormData({
                                tht_name: therapy.tht_name,
                                tht_description: therapy.tht_description,
                              });
                              setOpenDialog(true);
                            }}
                            color="primary"
                          >
                            <IconEdit size={16} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Eliminar terapia">
                          <IconButton
                            size="small"
                            onClick={() => setDeleteDialog({ open: true, therapy, loading: false })}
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

        {!loading && filteredTherapies.length > 0 && (
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={filteredTherapies.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(e, newPage) => setPage(newPage)}
            onRowsPerPageChange={e => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
            labelRowsPerPage="Filas por página:"
          />
        )}
      </Paper>

      {/* Diálogo crear/editar/ver */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
        TransitionComponent={Transition}
      >
        <DialogTitle>
          <Stack direction="row" alignItems="center" spacing={1}>
            {dialogMode === 'create' ? <IconPlus /> : dialogMode === 'edit' ? <IconEdit /> : <IconEye />}
            <Typography variant="h6">
              {dialogMode === 'create'
                ? 'Crear Nueva Terapia'
                : dialogMode === 'edit'
                ? 'Editar Terapia'
                : 'Ver Terapia'}
            </Typography>
          </Stack>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <CustomFormLabel htmlFor="tht_name">Nombre *</CustomFormLabel>
              <CustomTextField
                id="tht_name"
                fullWidth
                value={formData.tht_name}
                onChange={e => setFormData({ ...formData, tht_name: e.target.value })}
                disabled={dialogMode === 'view'}
                error={!!errors.tht_name}
                helperText={errors.tht_name}
                placeholder="Nombre de la terapia"
              />
            </Grid>
            <Grid item xs={12}>
              <CustomFormLabel htmlFor="tht_description">Descripción</CustomFormLabel>
              <CustomTextField
                id="tht_description"
                fullWidth
                multiline
                rows={2}
                value={formData.tht_description}
                onChange={e => setFormData({ ...formData, tht_description: e.target.value })}
                disabled={dialogMode === 'view'}
                placeholder="Descripción breve"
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
              onClick={saveTherapy}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={16} /> : dialogMode === 'create' ? <IconPlus /> : <IconCheck />}
            >
              {loading
                ? 'Guardando...'
                : dialogMode === 'create'
                ? 'Crear Terapia'
                : 'Guardar Cambios'}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Diálogo de confirmación de eliminación */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, therapy: null, loading: false })}
        maxWidth="xs"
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
          <Typography>
            ¿Está seguro de que desea eliminar la terapia{' '}
            <strong>{deleteDialog.therapy?.tht_name}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <CustomOutlinedButton onClick={() => setDeleteDialog({ open: false, therapy: null, loading: false })} disabled={deleteDialog.loading}>
            Cancelar
          </CustomOutlinedButton>
          <Button
            variant="contained"
            color="error"
            onClick={confirmDeleteTherapy}
            disabled={deleteDialog.loading}
            startIcon={deleteDialog.loading ? <CircularProgress size={16} /> : <IconTrash />}
          >
            {deleteDialog.loading ? 'Eliminando...' : 'Eliminar Terapia'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar para mensajes */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </PageContainer>
  );
};

export default TherapiesManagement;