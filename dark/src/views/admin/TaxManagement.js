// dark/src/views/admin/TaxManagement.js
import React, { useState, useEffect } from 'react';
import {
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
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
  DialogContentText,
  Slide,
  LinearProgress,
  TablePagination,
} from '@mui/material';

import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconSearch,
  IconRefresh,
  IconPercentage,
  IconAlertTriangle,
  IconCheck,
  IconFilter,
  IconDownload,
} from '@tabler/icons';

// Imports de componentes corregidos para tu estructura
import Breadcrumb from 'src/layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from 'src/components/container/PageContainer';
import CustomTextField from 'src/components/forms/theme-elements/CustomTextField';
import CustomFormLabel from 'src/components/forms/theme-elements/CustomFormLabel';

// Importar jwt-decode si se va a decodificar el token en el frontend
// import { jwtDecode } from 'jwt-decode'; // Asegúrate de instalar esta librería: npm install jwt-decode

// Transition para diálogos
const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const TaxManagement = () => {
  // 📋 Estados principales
  const [taxes, setTaxes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // 📋 Estados para paginación
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // 📋 Estados para formularios
  const [openDialog, setOpenDialog] = useState(false); // Corregido: antes mencionaste setOpenModal, pero el código usa setOpenDialog
  const [dialogMode, setDialogMode] = useState('create');
  const [selectedTax, setSelectedTax] = useState(null);

  // 🗑️ Estados para confirmación de eliminación
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    tax: null,
    loading: false,
  });

  // 📋 Estados para mensajes
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  // 📋 Estados del formulario
  const [formData, setFormData] = useState({
    tax_name: '',
    tax_percentage: '',
    tax_description: '',
  });

  // 🔄 Estados para validación
  const [errors, setErrors] = useState({});

  // 🍞 Breadcrumb
  const BCrumb = [
    { to: '/', title: 'Inicio' },
    { to: '/admin', title: 'Administración' },
    { title: 'Gestión de Impuestos' },
  ];

  // Helper para obtener el user_process del token JWT
  // Se asume que el token está guardado en localStorage.
  // Es altamente recomendable instalar 'jwt-decode' (npm install jwt-decode)
  // para extraer el nombre de usuario del token de forma segura.
  const getUserProcessFromToken = () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        // --- OPCIÓN SEGURA (REQUIERE 'jwt-decode') ---
        // const decodedToken = jwtDecode(token);
        // return decodedToken.username; // Ajusta 'username' según el campo de tu token

        // --- OPCIÓN TEMPORAL/DEV (MENOS SEGURA, CAMBIAR EN PRODUCCIÓN) ---
        // Si no usas jwt-decode, podrías hardcodear para desarrollo o
        // pasar el nombre de usuario en el login y guardarlo también.
        // Por ahora, un valor de ejemplo:
        console.warn("ADVERTENCIA: 'user_process' está hardcodeado o es un valor por defecto. Considere decodificar el JWT para obtener el username del usuario loggeado.");
        return 'admin'; // Valor por defecto o del token si se implementa
      }
    } catch (e) {
      console.error("Error al obtener 'user_process' del token:", e);
    }
    return 'default_user'; // Fallback si no hay token o hay error al decodificar
  };

  // 🔧 FUNCIÓN: Obtener token con validación
  const getAuthToken = () => {
    const token = localStorage.getItem('token');
    console.log('🔍 Token debug:', {
      exists: !!token,
      tokenLength: token ? token.length : 0
    });

    if (!token) {
      console.error('❌ No se encontró token en localStorage con key "token"');
      showSnackbar('Error: No hay token de autenticación. Por favor, inicie sesión nuevamente.', 'error');
      return null;
    }

    return {
      'Content-Type': 'application/json',
      'tokenapp': token
    };
  };

  // 🔧 FUNCIÓN HELPER: Extraer datos de estructuras anidadas
  const extractData = (response) => {
    console.log('🔍 Extrayendo datos de respuesta:', response);

    let data = response;
    let iterations = 0;
    const maxIterations = 5;

    while (data && data.data && !Array.isArray(data.data) && typeof data.data === 'object' && iterations < maxIterations) {
      console.log(`🔍 Iteración ${iterations + 1}: Desenrollando`, data);
      data = data.data;
      iterations++;
    }

    if (data && Array.isArray(data.data)) {
      console.log('✅ Array encontrado en data.data:', data.data);
      return data.data;
    }

    if (Array.isArray(data)) {
      console.log('✅ Data es array directo:', data);
      return data;
    }

    if (data && typeof data === 'object' && (data.tax_id)) {
      console.log('✅ Objeto individual encontrado:', data);
      return [data];
    }

    console.log('⚠️ Estructura no reconocida, devolviendo array vacío');
    return [];
  };

  // 🚀 Cargar datos al montar el componente
  useEffect(() => {
    fetchTaxes();
  }, []);

  // 📊 Función para mostrar mensajes
  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  // 📋 FUNCIÓN: Obtener lista de impuestos
  const fetchTaxes = async () => {
    try {
      setLoading(true);
      const headers = getAuthToken();
      if (!headers) return;

      console.log('🔍 Enviando request a:', 'http://127.0.0.1:5000/admin/taxes');
      console.log('🔍 Headers:', headers);

      const response = await fetch('http://127.0.0.1:5000/admin/taxes', {
        method: 'GET',
        headers: headers,
      });

      console.log('🔍 Response status:', response.status);
      console.log('🔍 Response headers:', Object.fromEntries(response.headers.entries()));

      const text = await response.text();
      console.log('🔍 Response raw text:', text);

      let data;
      try {
        data = JSON.parse(text);
        console.log('🔍 Parsed JSON:', data);
      } catch (parseError) {
        console.error('❌ Error parsing JSON:', parseError);
        showSnackbar('Error: Respuesta del servidor no es JSON válido', 'error');
        return;
      }

      if (response.ok && data.result) {
        const extractedData = extractData(data);
        console.log('✅ Datos extraídos:', extractedData);
        setTaxes(extractedData);
        showSnackbar(`${extractedData.length} impuestos cargados correctamente`);
      } else {
        console.error('❌ Error en respuesta:', data);
        showSnackbar(data.message || 'Error al cargar los impuestos', 'error');
      }
    } catch (error) {
      console.error('❌ Error en fetchTaxes:', error);
      showSnackbar('Error de conexión al servidor', 'error');
    } finally {
      setLoading(false);
    }
  };

  // 📝 FUNCIÓN: Crear nuevo impuesto
  // *** ESTA FUNCIÓN SE HA MOVIDO DENTRO DEL COMPONENTE TaxManagement ***
  const createTax = async (newTaxData) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setSnackbar({ open: true, message: 'No hay token de autenticación.', severity: 'error' });
        setLoading(false);
        return false; // Retornar false para indicar que no fue exitoso
      }

      // Obtener el user_process dinámicamente o usar un valor por defecto
      const userProcess = getUserProcessFromToken();
      if (!userProcess) {
        setSnackbar({ open: true, message: 'No se pudo determinar el usuario de proceso.', severity: 'error' });
        setLoading(false);
        return false;
      }

      const payload = {
        tax_name: newTaxData.tax_name,
        tax_percentage: newTaxData.tax_percentage,
        tax_description: newTaxData.tax_description,
        user_process: userProcess, // <--- user_process se añade aquí
      };

      const response = await fetch('http://127.0.0.1:5000/admin/taxes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'tokenapp': token,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      console.log('🔍 Response status:', response.status);
      console.log('🔍 Response headers:', Object.fromEntries(response.headers.entries())); // Corregido el log de headers
      console.log('🔍 Response raw text:', JSON.stringify(data, null, 4));
      console.log('🔍 Parsed JSON:', data);

      if (response.ok) { // response.ok es true para 200-299
        setSnackbar({ open: true, message: 'Impuesto creado con éxito.', severity: 'success' });
        fetchTaxes(); // Refrescar la lista
        setOpenDialog(false); // <-- setOpenDialog ahora es accesible y cierra el modal
        setFormData({}); // Limpiar el formulario
        return true; // Indicar éxito
      } else {
        console.error('❌ Error creando impuesto:', data);
        setSnackbar({ open: true, message: data.message || 'Error al crear el impuesto.', severity: 'error' });
        return false; // Indicar fallo
      }
    } catch (error) {
      console.error('❌ Error creando impuesto:', error);
      setSnackbar({ open: true, message: `Error de red: ${error.message}`, severity: 'error' });
      return false; // Indicar fallo
    } finally {
      setLoading(false);
    }
  };

  // ✏️ FUNCIÓN: Actualizar impuesto
  const updateTax = async (taxId, taxData) => {
    try {
      const headers = getAuthToken();
      if (!headers) return false;

      // Obtener el user_process para la actualización
      const userProcess = getUserProcessFromToken();
      if (!userProcess) {
        setSnackbar({ open: true, message: 'No se pudo determinar el usuario de proceso para actualizar.', severity: 'error' });
        return false;
      }

      const payload = {
        ...taxData, // Aquí ya vienen tax_name, tax_percentage, tax_description
        user_process: userProcess, // Añadir user_process para la actualización
      };

      console.log('🔍 Actualizando impuesto:', taxId, payload);

      const response = await fetch(`http://127.0.0.1:5000/admin/taxes/${taxId}`, {
        method: 'PUT',
        headers: headers,
        body: JSON.stringify(payload), // Enviar el payload completo
      });

      const data = await response.json();
      console.log('🔍 Respuesta actualizar impuesto:', data);

      if (response.ok && data.result) {
        showSnackbar('Impuesto actualizado exitosamente', 'success');
        fetchTaxes(); // Recargar lista
        return true;
      } else {
        showSnackbar(data.message || 'Error al actualizar impuesto', 'error');
        return false;
      }
    } catch (error) {
      console.error('❌ Error actualizando impuesto:', error);
      showSnackbar('Error de conexión al servidor', 'error');
      return false;
    }
  };

  // 🗑️ FUNCIÓN: Eliminar impuesto
  const deleteTax = async (taxId) => {
    try {
      setDeleteDialog(prev => ({ ...prev, loading: true }));
      const headers = getAuthToken();
      if (!headers) return false;

      const userProcess = getUserProcessFromToken();
      if (!userProcess) {
        setSnackbar({ open: true, message: 'No se pudo determinar el usuario de proceso para eliminar.', severity: 'error' });
        setDeleteDialog(prev => ({ ...prev, loading: false }));
        return false;
      }

      console.log('🔍 Eliminando impuesto:', taxId);

      const response = await fetch(`http://127.0.0.1:5000/admin/taxes/${taxId}`, {
        method: 'DELETE',
        headers: headers,
        body: JSON.stringify({ user_process: userProcess }), // Enviar user_process para eliminación
      });

      const data = await response.json();
      console.log('🔍 Respuesta eliminar impuesto:', data);

      if (response.ok && data.result) {
        showSnackbar('Impuesto eliminado exitosamente', 'success');
        fetchTaxes(); // Recargar lista
        return true;
      } else {
        showSnackbar(data.message || 'Error al eliminar impuesto', 'error');
        return false;
      }
    } catch (error) {
      console.error('❌ Error eliminando impuesto:', error);
      showSnackbar('Error de conexión al servidor', 'error');
      return false;
    } finally {
      setDeleteDialog(prev => ({ ...prev, loading: false }));
    }
  };

  // 🔍 Filtrar impuestos por búsqueda
  const filteredTaxes = taxes.filter(tax =>
    tax.tax_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tax.tax_description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 📄 Paginación
  const paginatedTaxes = filteredTaxes.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  // 📝 FUNCIONES DEL FORMULARIO
  const resetForm = () => {
    setFormData({
      tax_name: '',
      tax_percentage: '',
      tax_description: '',
    });
    setErrors({});
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.tax_name.trim()) {
      newErrors.tax_name = 'El nombre del impuesto es requerido';
    }

    if (!formData.tax_percentage || isNaN(formData.tax_percentage)) {
      newErrors.tax_percentage = 'El porcentaje debe ser un número válido';
    } else if (parseFloat(formData.tax_percentage) < 0) {
      newErrors.tax_percentage = 'El porcentaje no puede ser negativo';
    } else if (parseFloat(formData.tax_percentage) > 100) {
      newErrors.tax_percentage = 'El porcentaje no puede ser mayor a 100%';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFormSubmit = async () => {
    if (!validateForm()) return;

    const taxData = {
      tax_name: formData.tax_name.trim(),
      tax_percentage: parseFloat(formData.tax_percentage),
      tax_description: formData.tax_description.trim(),
    };

    let success = false;
    if (dialogMode === 'create') {
      success = await createTax(taxData);
    } else if (dialogMode === 'edit' && selectedTax) {
      success = await updateTax(selectedTax.tax_id, taxData);
    }

    // Esta lógica ya no es estrictamente necesaria aquí si createTax/updateTax
    // cierran el diálogo y resetean el formulario internamente.
    // Pero lo mantenemos para asegurar el reset en caso de que las funciones
    // no cierren el diálogo por alguna razón.
    if (success) {
      resetForm();
      setSelectedTax(null);
      // setOpenDialog(false); // Ya se llama dentro de createTax/updateTax
    }
  };

  // 🔧 FUNCIONES DE CONTROL DE DIÁLOGOS
  const openCreateDialog = () => {
    resetForm();
    setDialogMode('create');
    setSelectedTax(null);
    setOpenDialog(true);
  };

  const openEditDialog = (tax) => {
    setFormData({
      tax_name: tax.tax_name || '',
      tax_percentage: tax.tax_percentage || '',
      tax_description: tax.tax_description || '',
    });
    setDialogMode('edit');
    setSelectedTax(tax);
    setOpenDialog(true);
  };

  const openDeleteDialog = (tax) => {
    setDeleteDialog({
      open: true,
      tax: tax,
      loading: false,
    });
  };

  const handleDeleteConfirm = async () => {
    if (deleteDialog.tax) {
      const success = await deleteTax(deleteDialog.tax.tax_id);
      if (success) {
        setDeleteDialog({ open: false, tax: null, loading: false });
      }
    }
  };

  return (
    <PageContainer title="Gestión de Impuestos" description="Administrar impuestos del sistema">
      <Breadcrumb title="Gestión de Impuestos" items={BCrumb} />

      <Box mt={3}>
        {/* 📊 Header con título y botón crear */}
        <Box mb={3}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Stack>
              <Typography variant="h4" gutterBottom>
                Gestión de Impuestos
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Configure y administre los impuestos del sistema
              </Typography>
            </Stack>
            <Stack direction="row" spacing={2}>
              <Tooltip title="Recargar datos">
                <IconButton onClick={fetchTaxes} disabled={loading}>
                  <IconRefresh />
                </IconButton>
              </Tooltip>
              <Button variant="contained" startIcon={<IconPlus />} onClick={openCreateDialog} disabled={loading}>
                Nuevo Impuesto
              </Button>
            </Stack>
          </Stack>
        </Box>

        {/* 📊 Indicador de carga global */}
        {loading && (
          <Box sx={{ mb: 2 }}>
            <LinearProgress />
            <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
              Cargando impuestos...
            </Typography>
          </Box>
        )}

        {/* 🔍 Barra de búsqueda y filtros */}
        <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={8}>
              <TextField
                fullWidth
                placeholder="Buscar por nombre o descripción..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <IconSearch size={20} style={{ marginRight: 8 }} />,
                }}
                variant="outlined"
                size="small"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Stack direction="row" spacing={1} justifyContent="flex-end">
                <Tooltip title="Limpiar filtros">
                  <IconButton onClick={() => setSearchTerm('')} size="small">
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

        {/* 📊 Tabla de impuestos */}
        <TableContainer component={Paper} variant="outlined">
          <Table aria-label="tabla de impuestos" sx={{ whiteSpace: 'nowrap' }}>
            <TableHead>
              <TableRow>
                <TableCell>
                  <Typography variant="h6">Nombre del Impuesto</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="h6">Porcentaje</Typography>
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
                      Cargando impuestos...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : paginatedTaxes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                    <Typography variant="body2" color="textSecondary">
                      {searchTerm
                        ? `No se encontraron impuestos que coincidan con "${searchTerm}"`
                        : 'No hay impuestos registrados. Crea el primer impuesto.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedTaxes.map((tax, index) => (
                  <TableRow key={tax.tax_id || index} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <IconPercentage size={20} style={{ marginRight: 8, color: '#1976d2' }} />
                        <Typography variant="subtitle2" fontWeight={600}>
                          {tax.tax_name}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={`${tax.tax_percentage}%`}
                        color="primary"
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="textSecondary">
                        {tax.tax_description || 'Sin descripción'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={tax.tax_state ? 'Activo' : 'Inactivo'}
                        color={tax.tax_state ? 'success' : 'error'}
                        size="small"
                        icon={tax.tax_state ? <IconCheck size={16} /> : <IconAlertTriangle size={16} />}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Stack direction="row" spacing={1} justifyContent="center">
                        <Tooltip title="Editar impuesto">
                          <IconButton
                            size="small"
                            onClick={() => openEditDialog(tax)}
                            color="primary"
                          >
                            <IconEdit size={18} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Eliminar impuesto">
                          <IconButton
                            size="small"
                            onClick={() => openDeleteDialog(tax)}
                            color="error"
                          >
                            <IconTrash size={18} />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Paginación */}
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={filteredTaxes.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(event, newPage) => setPage(newPage)}
            onRowsPerPageChange={(event) => {
              setRowsPerPage(parseInt(event.target.value, 10));
              setPage(0);
            }}
            labelRowsPerPage="Filas por página:"
          />
        </TableContainer>

        {/* 📝 DIÁLOGO DE CREAR/EDITAR */}
        <Dialog
          open={openDialog}
          onClose={() => setOpenDialog(false)}
          TransitionComponent={Transition}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            {dialogMode === 'create' ? 'Crear Nuevo Impuesto' : 'Editar Impuesto'}
          </DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2 }}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <CustomFormLabel htmlFor="tax-name">
                    Nombre del Impuesto *
                  </CustomFormLabel>
                  <CustomTextField
                    id="tax-name"
                    fullWidth
                    placeholder="Ej: IVA, IESS, etc."
                    value={formData.tax_name}
                    onChange={(e) => setFormData({ ...formData, tax_name: e.target.value })}
                    error={!!errors.tax_name}
                    helperText={errors.tax_name}
                  />
                </Grid>

                <Grid item xs={12}>
                  <CustomFormLabel htmlFor="tax-percentage">
                    Porcentaje *
                  </CustomFormLabel>
                  <CustomTextField
                    id="tax-percentage"
                    fullWidth
                    type="number"
                    placeholder="Ej: 12.00"
                    value={formData.tax_percentage}
                    onChange={(e) => setFormData({ ...formData, tax_percentage: e.target.value })}
                    error={!!errors.tax_percentage}
                    helperText={errors.tax_percentage}
                    InputProps={{
                      endAdornment: '%',
                    }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <CustomFormLabel htmlFor="tax-description">
                    Descripción (opcional)
                  </CustomFormLabel>
                  <CustomTextField
                    id="tax-description"
                    fullWidth
                    multiline
                    rows={3}
                    placeholder="Descripción del impuesto..."
                    value={formData.tax_description}
                    onChange={(e) => setFormData({ ...formData, tax_description: e.target.value })}
                  />
                </Grid>
              </Grid>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>
              Cancelar
            </Button>
            <Button variant="contained" onClick={handleFormSubmit}>
              {dialogMode === 'create' ? 'Crear' : 'Actualizar'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* 🗑️ DIÁLOGO DE CONFIRMACIÓN DE ELIMINACIÓN */}
        <Dialog
          open={deleteDialog.open}
          onClose={() => setDeleteDialog({ open: false, tax: null, loading: false })}
          TransitionComponent={Transition}
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <IconAlertTriangle color="orange" style={{ marginRight: 8 }} />
              Confirmar Eliminación
            </Box>
          </DialogTitle>
          <DialogContent>
            <DialogContentText>
              ¿Está seguro que desea eliminar el impuesto <strong>"{deleteDialog.tax?.tax_name}"</strong>?
              <br />
              <br />
              Esta acción no se puede deshacer y el impuesto no podrá ser usado en nuevas facturas.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => setDeleteDialog({ open: false, tax: null, loading: false })}
              disabled={deleteDialog.loading}
            >
              Cancelar
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={handleDeleteConfirm}
              disabled={deleteDialog.loading}
              startIcon={deleteDialog.loading ? <CircularProgress size={16} /> : <IconTrash />}
            >
              {deleteDialog.loading ? 'Eliminando...' : 'Eliminar'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* 📨 SNACKBAR PARA MENSAJES */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert
            onClose={() => setSnackbar({ ...snackbar, open: false })}
            severity={snackbar.severity}
            sx={{ width: '100%' }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </PageContainer>
  );
};

export default TaxManagement;