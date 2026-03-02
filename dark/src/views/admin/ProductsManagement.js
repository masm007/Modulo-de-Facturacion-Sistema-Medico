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
  Chip,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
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
  IconBox,
} from '@tabler/icons';

import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from '../../components/container/PageContainer';
import CustomTextField from '../../components/forms/theme-elements/CustomTextField';
import CustomOutlinedButton from '../../components/forms/theme-elements/CustomOutlinedButton';
import CustomFormLabel from '../../components/forms/theme-elements/CustomFormLabel';

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const ProductsManagement = () => {
  // Estados
  const [products, setProducts] = useState([]);
  const [therapies, setTherapies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Diálogo
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState('create');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, product: null, loading: false });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  // Formulario
  const [formData, setFormData] = useState({
    pro_code: '',
    pro_name: '',
    pro_description: '',
    pro_price: '',
    pro_total_sessions: '',
    pro_duration_days: '',
    pro_image_url: '',
    pro_therapy_type_id: '',
  });
  const [errors, setErrors] = useState({});

  // Breadcrumb
  const BCrumb = [
    { to: '/', title: 'Inicio' },
    { to: '/admin', title: 'Administración' },
    { title: 'Gestión de Productos' },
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

  // Cargar productos y terapias
  useEffect(() => {
    loadProducts();
    loadTherapies();
  }, []);

  const loadProducts = async () => {
  setLoading(true);
  try {
    const headers = getRequestHeaders();
    if (!headers) return;
    const response = await fetch('http://127.0.0.1:5000/admin/products/list', {
      method: 'GET',
      headers,
    });
    const data = await response.json();

    console.log('Respuesta completa:', data);

    if (data.result && Array.isArray(data.data)) {
      setProducts(data.data);
      if (data.data.length === 0 && searchTerm) {
        showSnackbar('No se encontraron productos válidos', 'warning');
      }
    } else {
      setProducts([]);
      showSnackbar('No se encontraron productos válidos', 'warning');
    }
  } catch (error) {
    setProducts([]);
    showSnackbar('Error al cargar productos', 'error');
  } finally {
    setLoading(false);
  }
};

  const loadTherapies = async () => {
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
      }
    } catch {
      setTherapies([]);
    }
  };

  // Validación
  const validateForm = () => {
  const newErrors = {};
  // Validación de campos vacíos y numéricos
  if (!formData.pro_code.trim()) newErrors.pro_code = 'El código es requerido';
  if (!formData.pro_name.trim()) newErrors.pro_name = 'El nombre es requerido';
  if (!formData.pro_price || isNaN(formData.pro_price)) newErrors.pro_price = 'El precio es requerido y debe ser numérico';
  if (!formData.pro_total_sessions || isNaN(formData.pro_total_sessions)) newErrors.pro_total_sessions = 'Total de sesiones requerido y debe ser numérico';
  if (!formData.pro_duration_days || isNaN(formData.pro_duration_days)) newErrors.pro_duration_days = 'Duración requerida y debe ser numérica';
  if (!formData.pro_therapy_type_id) newErrors.pro_therapy_type_id = 'Debe seleccionar una terapia';

  // Validación de código único
  const codeExists = products.some(
    (p) =>
      p.pro_code === formData.pro_code &&
      (dialogMode !== 'edit' || p.pro_id !== selectedProduct?.pro_id)
  );
  if (codeExists) {
    newErrors.pro_code = 'El código ya está en uso por otro producto';
  }

  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};

  // Guardar producto
  const saveProduct = async () => {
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
          ? 'http://127.0.0.1:5000/admin/products/add'
          : 'http://127.0.0.1:5000/admin/products/update';
      const method = dialogMode === 'create' ? 'POST' : 'PATCH';
      let requestData = {
        ...formData,
        pro_price: parseFloat(formData.pro_price),
        pro_total_sessions: parseInt(formData.pro_total_sessions, 10),
        pro_duration_days: parseInt(formData.pro_duration_days, 10),
        user_process: 'admin',
      };
      if (dialogMode === 'edit') {
        requestData.pro_id = selectedProduct.pro_id;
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
            ? '✅ Producto creado correctamente'
            : '✅ Producto actualizado correctamente',
          'success'
        );
        setOpenDialog(false);
        await loadProducts();
        resetForm();
      } else {
        showSnackbar(data.message || 'Error al guardar producto', 'error');
      }
    } catch (error) {
      showSnackbar('Error de conexión', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Eliminar producto
  const confirmDeleteProduct = async () => {
    if (!deleteDialog.product) return;
    setDeleteDialog((prev) => ({ ...prev, loading: true }));
    try {
      const headers = getRequestHeaders();
      if (!headers) {
        setDeleteDialog((prev) => ({ ...prev, loading: false }));
        return;
      }
      const url = `http://127.0.0.1:5000/admin/products/delete/${deleteDialog.product.pro_id}/admin`;
      const response = await fetch(url, {
        method: 'DELETE',
        headers: headers,
      });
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
      const isSuccess = (
        (response.status >= 200 && response.status < 300) ||
        (response.status === 404 && (
          textResponse.toLowerCase().includes('eliminad') ||
          textResponse.toLowerCase().includes('no hay datos')
        )) ||
        (data && data.result === true) ||
        (Array.isArray(data) && data[0] === true) ||
        (textResponse && (
          textResponse.toLowerCase().includes('eliminad') ||
          textResponse.toLowerCase().includes('exitoso') ||
          textResponse.toLowerCase().includes('success') ||
          textResponse.toLowerCase().includes('no hay datos')
        ))
      );
      if (isSuccess) {
        let successMessage = '✅ Producto eliminado correctamente';
        if (data?.message) {
          successMessage = data.message;
        } else if (Array.isArray(data) && data[1]) {
          successMessage = data[1];
        } else if (textResponse && textResponse.length > 0 && textResponse !== 'null') {
          successMessage = textResponse;
        }
        showSnackbar(successMessage, 'success');
        setDeleteDialog({ open: false, product: null, loading: false });
        await loadProducts();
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
              errorMessage = 'Producto no encontrado o ya eliminado';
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
      pro_code: '',
      pro_name: '',
      pro_description: '',
      pro_price: '',
      pro_total_sessions: '',
      pro_duration_days: '',
      pro_image_url: '',
      pro_therapy_type_id: '',
    });
    setSelectedProduct(null);
    setErrors({});
  };

  // Snackbar
  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  // Filtros y paginación
  const filteredProducts = products.filter((product) =>
    product.pro_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const paginatedProducts = filteredProducts.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  // Obtener nombre de terapia por id
  const getTherapyName = (id) => {
    const therapy = therapies.find(t => t.tht_id === id);
    return therapy ? therapy.tht_name : '';
  };

  return (
    <PageContainer title="Gestión de Productos" description="Administración de productos">
      <Breadcrumb title="Gestión de Productos" items={BCrumb} />
      <Paper sx={{ p: 3 }}>
        <Box sx={{ mb: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
            <Box>
              <Typography variant="h4" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                <IconBox size={28} />
                Gestión de Productos
              </Typography>
              <Typography variant="subtitle1" color="textSecondary">
                Administra los productos del centro médico
              </Typography>
            </Box>
            <Stack direction="row" spacing={2}>
              <Tooltip title="Actualizar datos">
                <IconButton onClick={loadProducts} disabled={loading} color="primary">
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
                Nuevo Producto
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
                placeholder="Buscar por nombre de producto..."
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
          <Table aria-label="tabla de productos" sx={{ whiteSpace: 'nowrap', tableLayout: 'fixed' }}>
            <TableHead>
              <TableRow>
                <TableCell><Typography variant="h6">Código</Typography></TableCell>
                <TableCell><Typography variant="h6">Nombre</Typography></TableCell>
                <TableCell><Typography variant="h6">Terapia</Typography></TableCell>
                <TableCell><Typography variant="h6">Precio</Typography></TableCell>
                <TableCell><Typography variant="h6">Sesiones</Typography></TableCell>
                <TableCell><Typography variant="h6">Duración (días)</Typography></TableCell>
                <TableCell><Typography variant="h6">Estado</Typography></TableCell>
                <TableCell align="center"><Typography variant="h6">Acciones</Typography></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                    <CircularProgress />
                    <Typography variant="body2" sx={{ mt: 2 }}>Cargando productos...</Typography>
                  </TableCell>
                </TableRow>
              ) : paginatedProducts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                    <Typography variant="body2" color="textSecondary">
                      {searchTerm ? 'No se encontraron productos' : 'No hay productos registrados'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedProducts.map((product) => (
                  <TableRow key={product.pro_id} hover>
                    <TableCell>{product.pro_code}</TableCell>
                    <TableCell>{product.pro_name}</TableCell>
                    <TableCell>{getTherapyName(product.pro_therapy_type_id)}</TableCell>
                    <TableCell>${product.pro_price}</TableCell>
                    <TableCell>{product.pro_total_sessions}</TableCell>
                    <TableCell>{product.pro_duration_days}</TableCell>
                    <TableCell>
                      <Chip
                        label={product.pro_state ? 'Activo' : 'Inactivo'}
                        color={product.pro_state ? 'success' : 'error'}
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
                              setSelectedProduct(product);
                              setFormData({
                                pro_code: product.pro_code,
                                pro_name: product.pro_name,
                                pro_description: product.pro_description,
                                pro_price: product.pro_price,
                                pro_total_sessions: product.pro_total_sessions,
                                pro_duration_days: product.pro_duration_days,
                                pro_image_url: product.pro_image_url,
                                pro_therapy_type_id: product.pro_therapy_type_id,
                              });
                              setOpenDialog(true);
                            }}
                            color="info"
                          >
                            <IconEye size={16} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Editar producto">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setDialogMode('edit');
                              setSelectedProduct(product);
                              setFormData({
                                pro_code: product.pro_code,
                                pro_name: product.pro_name,
                                pro_description: product.pro_description,
                                pro_price: product.pro_price,
                                pro_total_sessions: product.pro_total_sessions,
                                pro_duration_days: product.pro_duration_days,
                                pro_image_url: product.pro_image_url,
                                pro_therapy_type_id: product.pro_therapy_type_id,
                              });
                              setOpenDialog(true);
                            }}
                            color="primary"
                          >
                            <IconEdit size={16} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Eliminar producto">
                          <IconButton
                            size="small"
                            onClick={() => setDeleteDialog({ open: true, product, loading: false })}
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

        {!loading && filteredProducts.length > 0 && (
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={filteredProducts.length}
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
                ? 'Crear Nuevo Producto'
                : dialogMode === 'edit'
                ? 'Editar Producto'
                : 'Ver Producto'}
            </Typography>
          </Stack>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <CustomFormLabel htmlFor="pro_code">Código *</CustomFormLabel>
              <CustomTextField
                id="pro_code"
                fullWidth
                value={formData.pro_code}
                onChange={e => setFormData({ ...formData, pro_code: e.target.value })}
                disabled={dialogMode === 'view'}
                error={!!errors.pro_code}
                helperText={errors.pro_code}
                placeholder="Código del producto"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <CustomFormLabel htmlFor="pro_name">Nombre *</CustomFormLabel>
              <CustomTextField
                id="pro_name"
                fullWidth
                value={formData.pro_name}
                onChange={e => setFormData({ ...formData, pro_name: e.target.value })}
                disabled={dialogMode === 'view'}
                error={!!errors.pro_name}
                helperText={errors.pro_name}
                placeholder="Nombre del producto"
              />
            </Grid>
            <Grid item xs={12}>
              <CustomFormLabel htmlFor="pro_description">Descripción</CustomFormLabel>
              <CustomTextField
                id="pro_description"
                fullWidth
                multiline
                rows={2}
                value={formData.pro_description}
                onChange={e => setFormData({ ...formData, pro_description: e.target.value })}
                disabled={dialogMode === 'view'}
                placeholder="Descripción breve"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <CustomFormLabel htmlFor="pro_price">Precio *</CustomFormLabel>
              <CustomTextField
                id="pro_price"
                fullWidth
                type="number"
                value={formData.pro_price}
                onChange={e => setFormData({ ...formData, pro_price: e.target.value })}
                disabled={dialogMode === 'view'}
                error={!!errors.pro_price}
                helperText={errors.pro_price}
                placeholder="Precio"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <CustomFormLabel htmlFor="pro_total_sessions">Total de Sesiones *</CustomFormLabel>
              <CustomTextField
                id="pro_total_sessions"
                fullWidth
                type="number"
                value={formData.pro_total_sessions}
                onChange={e => setFormData({ ...formData, pro_total_sessions: e.target.value })}
                disabled={dialogMode === 'view'}
                error={!!errors.pro_total_sessions}
                helperText={errors.pro_total_sessions}
                placeholder="Número de sesiones"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <CustomFormLabel htmlFor="pro_duration_days">Duración (días) *</CustomFormLabel>
              <CustomTextField
                id="pro_duration_days"
                fullWidth
                type="number"
                value={formData.pro_duration_days}
                onChange={e => setFormData({ ...formData, pro_duration_days: e.target.value })}
                disabled={dialogMode === 'view'}
                error={!!errors.pro_duration_days}
                helperText={errors.pro_duration_days}
                placeholder="Duración en días"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <CustomFormLabel htmlFor="pro_image_url">URL de Imagen</CustomFormLabel>
              <CustomTextField
                id="pro_image_url"
                fullWidth
                value={formData.pro_image_url}
                onChange={e => setFormData({ ...formData, pro_image_url: e.target.value })}
                disabled={dialogMode === 'view'}
                placeholder="URL de la imagen"
              />
            </Grid>
            <Grid item xs={12}>
              <CustomFormLabel htmlFor="pro_therapy_type_id">Terapia *</CustomFormLabel>
              <FormControl fullWidth error={!!errors.pro_therapy_type_id}>
                <InputLabel id="therapy-select-label">Seleccione una terapia</InputLabel>
                <Select
                  labelId="therapy-select-label"
                  id="pro_therapy_type_id"
                  value={formData.pro_therapy_type_id}
                  label="Seleccione una terapia"
                  onChange={e => setFormData({ ...formData, pro_therapy_type_id: e.target.value })}
                  disabled={dialogMode === 'view'}
                >
                  {therapies.map((therapy) => (
                    <MenuItem key={therapy.tht_id} value={therapy.tht_id}>
                      {therapy.tht_name}
                    </MenuItem>
                  ))}
                </Select>
                {errors.pro_therapy_type_id && (
                  <Typography variant="caption" color="error">{errors.pro_therapy_type_id}</Typography>
                )}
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
              onClick={saveProduct}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={16} /> : dialogMode === 'create' ? <IconPlus /> : <IconCheck />}
            >
              {loading
                ? 'Guardando...'
                : dialogMode === 'create'
                ? 'Crear Producto'
                : 'Guardar Cambios'}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Diálogo de confirmación de eliminación */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, product: null, loading: false })}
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
            ¿Está seguro de que desea eliminar el producto{' '}
            <strong>{deleteDialog.product?.pro_name}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <CustomOutlinedButton onClick={() => setDeleteDialog({ open: false, product: null, loading: false })} disabled={deleteDialog.loading}>
            Cancelar
          </CustomOutlinedButton>
          <Button
            variant="contained"
            color="error"
            onClick={confirmDeleteProduct}
            disabled={deleteDialog.loading}
            startIcon={deleteDialog.loading ? <CircularProgress size={16} /> : <IconTrash />}
          >
            {deleteDialog.loading ? 'Eliminando...' : 'Eliminar Producto'}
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

export default ProductsManagement;