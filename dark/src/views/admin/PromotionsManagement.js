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
  IconDiscount2,
} from '@tabler/icons';

import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from '../../components/container/PageContainer';
import CustomTextField from '../../components/forms/theme-elements/CustomTextField';
import CustomOutlinedButton from '../../components/forms/theme-elements/CustomOutlinedButton';
import CustomFormLabel from '../../components/forms/theme-elements/CustomFormLabel';

const Transition = React.forwardRef(function Transition(props, ref) {
  return React.createElement(Slide, { direction: "up", ref, ...props });
});

function PromotionsManagement() {
  // Estados
  const [promotions, setPromotions] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Diálogo
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState('create');
  const [selectedPromotion, setSelectedPromotion] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, promotion: null, loading: false });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  // Formulario
  const [formData, setFormData] = useState({
    ppr_product_id: '',
    ppr_name: '',
    ppr_description: '',
    ppr_discount_percent: '',
    ppr_extra_sessions: '',
    ppr_start_date: '',
    ppr_end_date: '',
    ppr_state: true,
  });
  const [errors, setErrors] = useState({});

  // Breadcrumb
  const BCrumb = [
    { to: '/', title: 'Inicio' },
    { to: '/admin', title: 'Administración' },
    { title: 'Gestión de Promociones' },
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

  // Cargar promociones y productos
  useEffect(() => {
    loadPromotions();
    loadProducts();
  }, []);

  const loadPromotions = async () => {
    setLoading(true);
    try {
      const headers = getRequestHeaders();
      if (!headers) return;
      const response = await fetch('http://127.0.0.1:5000/admin/promotions', {
        method: 'GET',
        headers,
      });
      const data = await response.json();
      if (data.result && Array.isArray(data.data)) {
        setPromotions(data.data);
        if (data.data.length === 0 && searchTerm) {
          showSnackbar('No se encontraron promociones válidas', 'warning');
        }
      } else {
        setPromotions([]);
        showSnackbar('No se encontraron promociones válidas', 'warning');
      }
    } catch (error) {
      setPromotions([]);
      showSnackbar('Error al cargar promociones', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadProducts = async () => {
    try {
      const headers = getRequestHeaders();
      if (!headers) return;
      const response = await fetch('http://127.0.0.1:5000/admin/products/list', {
        method: 'GET',
        headers,
      });
      const data = await response.json();
      if (data.result && Array.isArray(data.data)) {
        setProducts(data.data);
      } else {
        setProducts([]);
      }
    } catch (error) {
      setProducts([]);
    }
  };

  // Validación
  const validateForm = () => {
    const newErrors = {};
    if (!formData.ppr_product_id) newErrors.ppr_product_id = 'Debe seleccionar un producto';
    if (!formData.ppr_name.trim()) newErrors.ppr_name = 'El nombre es requerido';
    if (!formData.ppr_discount_percent || isNaN(formData.ppr_discount_percent)) newErrors.ppr_discount_percent = 'El descuento es requerido y debe ser numérico';
    if (formData.ppr_extra_sessions === '' || isNaN(formData.ppr_extra_sessions)) newErrors.ppr_extra_sessions = 'Sesiones extra requeridas y debe ser numérico';
    if (!formData.ppr_start_date) newErrors.ppr_start_date = 'Fecha de inicio requerida';
    if (!formData.ppr_end_date) newErrors.ppr_end_date = 'Fecha de fin requerida';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Guardar promoción
  const savePromotion = async () => {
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
          ? 'http://127.0.0.1:5000/admin/promotions/add'
          : 'http://127.0.0.1:5000/admin/promotions/update';
      const method = dialogMode === 'create' ? 'POST' : 'PATCH';

      // Solo enviar los campos que espera el backend
      let requestData = {
        ppr_product_id: formData.ppr_product_id,
        ppr_name: formData.ppr_name,
        ppr_description: formData.ppr_description,
        ppr_discount_percent: parseFloat(formData.ppr_discount_percent),
        ppr_extra_sessions: parseInt(formData.ppr_extra_sessions, 10),
        ppr_start_date: formData.ppr_start_date,
        ppr_end_date: formData.ppr_end_date,
        ppr_state: formData.ppr_state,
        user_created: 'admin',
      };
      if (dialogMode === 'edit') {
        requestData.user_modified = 'admin';
        requestData.ppr_id = selectedPromotion.ppr_id;
        // Eliminar user_created para PATCH
        delete requestData.user_created;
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
            ? '✅ Promoción creada correctamente'
            : '✅ Promoción actualizada correctamente',
          'success'
        );
        setOpenDialog(false);
        await loadPromotions();
        resetForm();
      } else {
        showSnackbar(
          typeof data.message === 'string'
            ? data.message
            : JSON.stringify(data.message || data),
          'error'
        );
      }
    } catch (error) {
      showSnackbar('Error de conexión', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Eliminar promoción
  const confirmDeletePromotion = async () => {
    if (!deleteDialog.promotion) return;
    setDeleteDialog((prev) => ({ ...prev, loading: true }));
    try {
      const headers = getRequestHeaders();
      if (!headers) {
        setDeleteDialog((prev) => ({ ...prev, loading: false }));
        return;
      }
      const url = `http://127.0.0.1:5000/admin/promotions/delete/${deleteDialog.promotion.ppr_id}/admin`;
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
      } catch (err) {}
      const isSuccess = (
        (response.status >= 200 && response.status < 300) ||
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
        let successMessage = '✅ Promoción eliminada correctamente';
        if (data?.message) {
          successMessage = data.message;
        } else if (Array.isArray(data) && data[1]) {
          successMessage = data[1];
        } else if (textResponse && textResponse.length > 0 && textResponse !== 'null') {
          successMessage = textResponse;
        }
        showSnackbar(
          typeof successMessage === 'string'
            ? successMessage
            : JSON.stringify(successMessage),
          'success'
        );
        setDeleteDialog({ open: false, promotion: null, loading: false });
        await loadPromotions();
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
              errorMessage = 'Promoción no encontrada o ya eliminada';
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
        showSnackbar(
          typeof errorMessage === 'string'
            ? `❌ Error al eliminar: ${errorMessage}`
            : `❌ Error al eliminar: ${JSON.stringify(errorMessage)}`,
          'error'
        );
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
      ppr_product_id: '',
      ppr_name: '',
      ppr_description: '',
      ppr_discount_percent: '',
      ppr_extra_sessions: '',
      ppr_start_date: '',
      ppr_end_date: '',
      ppr_state: true,
    });
    setSelectedPromotion(null);
    setErrors({});
  };

  // Snackbar - SIEMPRE STRING
  const showSnackbar = (message, severity) => {
    setSnackbar({
      open: true,
      message: typeof message === 'string' ? message : JSON.stringify(message),
      severity
    });
  };

  // Filtros y paginación
  const filteredPromotions = promotions.filter((promo) =>
  promo.ppr_name?.toLowerCase().includes(searchTerm.toLowerCase())
);
  const paginatedPromotions = filteredPromotions.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  // Obtener nombre de producto por id
  const getProductName = (id) => {
    const product = products.find(p => p.pro_id === id);
    return product ? product.pro_name : '';
  };

  // Render
  return React.createElement(
    PageContainer,
    { title: "Gestión de Promociones", description: "Administración de promociones" },
    React.createElement(Breadcrumb, { title: "Gestión de Promociones", items: BCrumb }),
    React.createElement(
      Paper,
      { sx: { p: 3 } },
      React.createElement(
        Box,
        { sx: { mb: 3 } },
        React.createElement(
          Stack,
          { direction: "row", justifyContent: "space-between", alignItems: "center", spacing: 2 },
          React.createElement(
            Box,
            null,
            React.createElement(
              Typography,
              { variant: "h4", sx: { mb: 1, display: 'flex', alignItems: 'center', gap: 1 } },
              React.createElement(IconDiscount2, { size: 28 }),
              "Gestión de Promociones"
            ),
            React.createElement(
              Typography,
              { variant: "subtitle1", color: "textSecondary" },
              "Administra las promociones del centro médico"
            )
          ),
          React.createElement(
            Stack,
            { direction: "row", spacing: 2 },
            React.createElement(
              Tooltip,
              { title: "Actualizar datos" },
              React.createElement(
                IconButton,
                { onClick: loadPromotions, disabled: loading, color: "primary" },
                React.createElement(IconRefresh, null)
              )
            ),
            React.createElement(
              Button,
              {
                variant: "contained",
                startIcon: React.createElement(IconPlus, null),
                onClick: function () {
                  setDialogMode('create');
                  resetForm();
                  setOpenDialog(true);
                },
                disabled: loading
              },
              "Nueva Promoción"
            )
          )
        )
      ),
      loading &&
        React.createElement(
          Box,
          { sx: { mb: 2 } },
          React.createElement(LinearProgress, null),
          React.createElement(
            Typography,
            { variant: "caption", color: "textSecondary", sx: { mt: 1, display: 'block' } },
            "Cargando datos..."
          )
        ),
      React.createElement(
        Paper,
        { variant: "outlined", sx: { p: 2, mb: 3 } },
        React.createElement(
          Grid,
          { container: true, spacing: 3, alignItems: "center" },
          React.createElement(
            Grid,
            { item: true, xs: 12, md: 6 },
            React.createElement(TextField, {
              fullWidth: true,
              placeholder: "Buscar por nombre de promoción...",
              value: searchTerm,
              onChange: function (e) { setSearchTerm(e.target.value); },
              InputProps: {
                startAdornment: React.createElement(IconSearch, { size: 20, style: { marginRight: 8 } })
              },
              variant: "outlined",
              size: "small"
            })
          )
        )
      ),
      React.createElement(
        TableContainer,
        null,
        React.createElement(
          Table,
          { "aria-label": "tabla de promociones", sx: { whiteSpace: 'nowrap', tableLayout: 'fixed' } },
          React.createElement(
            TableHead,
            null,
            React.createElement(
              TableRow,
              null,
              React.createElement(TableCell, null, React.createElement(Typography, { variant: "h6" }, "Producto")),
              React.createElement(TableCell, null, React.createElement(Typography, { variant: "h6" }, "Nombre")),
              React.createElement(TableCell, null, React.createElement(Typography, { variant: "h6" }, "Descripción")),
              React.createElement(TableCell, null, React.createElement(Typography, { variant: "h6" }, "% Descuento")),
              React.createElement(TableCell, null, React.createElement(Typography, { variant: "h6" }, "Sesiones Extra")),
              React.createElement(TableCell, null, React.createElement(Typography, { variant: "h6" }, "Fecha Inicio")),
              React.createElement(TableCell, null, React.createElement(Typography, { variant: "h6" }, "Fecha Fin")),
              React.createElement(TableCell, null, React.createElement(Typography, { variant: "h6" }, "Estado")),
              React.createElement(TableCell, { align: "center" }, React.createElement(Typography, { variant: "h6" }, "Acciones"))
            )
          ),
          React.createElement(
            TableBody,
            null,
            loading
              ? React.createElement(
                  TableRow,
                  null,
                  React.createElement(
                    TableCell,
                    { colSpan: 9, align: "center", sx: { py: 4 } },
                    React.createElement(CircularProgress, null),
                    React.createElement(
                      Typography,
                      { variant: "body2", sx: { mt: 2 } },
                      "Cargando promociones..."
                    )
                  )
                )
              : paginatedPromotions.length === 0
              ? React.createElement(
                  TableRow,
                  null,
                  React.createElement(
                    TableCell,
                    { colSpan: 9, align: "center", sx: { py: 4 } },
                    React.createElement(
                      Typography,
                      { variant: "body2", color: "textSecondary" },
                      searchTerm ? "No se encontraron promociones" : "No hay promociones registradas"
                    )
                  )
                )
              : paginatedPromotions.map(function (promo) {
                  return React.createElement(
                    TableRow,
                    { key: promo.ppr_id, hover: true },
                    React.createElement(TableCell, null, getProductName(promo.ppr_product_id)),
                    React.createElement(TableCell, null, promo.ppr_name),
                    React.createElement(TableCell, null, promo.ppr_description),
                    React.createElement(TableCell, null, promo.ppr_discount_percent),
                    React.createElement(TableCell, null, promo.ppr_extra_sessions),
                    React.createElement(TableCell, null, promo.ppr_start_date),
                    React.createElement(TableCell, null, promo.ppr_end_date),
                    React.createElement(
                      TableCell,
                      null,
                      React.createElement(Chip, {
                        label: promo.ppr_state ? "Activa" : "Inactiva",
                        color: promo.ppr_state ? "success" : "error",
                        size: "small",
                        sx: { borderRadius: "8px" }
                      })
                    ),
                    React.createElement(
                      TableCell,
                      { align: "center" },
                      React.createElement(
                        Stack,
                        { direction: "row", spacing: 0.5, justifyContent: "center" },
                        React.createElement(
                          Tooltip,
                          { title: "Ver detalles" },
                          React.createElement(
                            IconButton,
                            {
                              size: "small",
                              onClick: function () {
                                setDialogMode("view");
                                setSelectedPromotion(promo);
                                setFormData({
                                  ppr_product_id: promo.ppr_product_id,
                                  ppr_name: promo.ppr_name,
                                  ppr_description: promo.ppr_description,
                                  ppr_discount_percent: promo.ppr_discount_percent,
                                  ppr_extra_sessions: promo.ppr_extra_sessions,
                                  ppr_start_date: promo.ppr_start_date,
                                  ppr_end_date: promo.ppr_end_date,
                                  ppr_state: promo.ppr_state,
                                });
                                setOpenDialog(true);
                              },
                              color: "info"
                            },
                            React.createElement(IconEye, { size: 16 })
                          )
                        ),
                        React.createElement(
                          Tooltip,
                          { title: "Editar promoción" },
                          React.createElement(
                            IconButton,
                            {
                              size: "small",
                              onClick: function () {
                                setDialogMode("edit");
                                setSelectedPromotion(promo);
                                setFormData({
                                  ppr_product_id: promo.ppr_product_id,
                                  ppr_name: promo.ppr_name,
                                  ppr_description: promo.ppr_description,
                                  ppr_discount_percent: promo.ppr_discount_percent,
                                  ppr_extra_sessions: promo.ppr_extra_sessions,
                                  ppr_start_date: promo.ppr_start_date,
                                  ppr_end_date: promo.ppr_end_date,
                                  ppr_state: promo.ppr_state,
                                });
                                setOpenDialog(true);
                              },
                              color: "primary"
                            },
                            React.createElement(IconEdit, { size: 16 })
                          )
                        ),
                        React.createElement(
                          Tooltip,
                          { title: "Eliminar promoción" },
                          React.createElement(
                            IconButton,
                            {
                              size: "small",
                              onClick: function () {
                                setDeleteDialog({ open: true, promotion: promo, loading: false });
                              },
                              color: "error",
                              disabled: loading
                            },
                            React.createElement(IconTrash, { size: 16 })
                          )
                        )
                      )
                    )
                  );
                })
          )
        )
      ),
      !loading && filteredPromotions.length > 0 &&
        React.createElement(TablePagination, {
          rowsPerPageOptions: [5, 10, 25],
          component: "div",
          count: filteredPromotions.length,
          rowsPerPage: rowsPerPage,
          page: page,
          onPageChange: function (e, newPage) { setPage(newPage); },
          onRowsPerPageChange: function (e) { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); },
          labelRowsPerPage: "Filas por página:"
        })
    ),
    // Diálogo crear/editar/ver
    React.createElement(
      Dialog,
      {
        open: openDialog,
        onClose: function () { setOpenDialog(false); },
        maxWidth: "sm",
        fullWidth: true,
        TransitionComponent: Transition
      },
      React.createElement(
        DialogTitle,
        null,
        React.createElement(
          Stack,
          { direction: "row", alignItems: "center", spacing: 1 },
          dialogMode === 'create'
            ? React.createElement(IconPlus, null)
            : dialogMode === 'edit'
            ? React.createElement(IconEdit, null)
            : React.createElement(IconEye, null),
          React.createElement(
            Typography,
            { variant: "h6" },
            dialogMode === 'create'
              ? 'Crear Nueva Promoción'
              : dialogMode === 'edit'
              ? 'Editar Promoción'
              : 'Ver Promoción'
          )
        )
      ),
      React.createElement(
        DialogContent,
        null,
        React.createElement(
          Grid,
          { container: true, spacing: 3, sx: { mt: 1 } },
          React.createElement(
            Grid,
            { item: true, xs: 12 },
            React.createElement(CustomFormLabel, { htmlFor: "ppr_product_id" }, "Producto *"),
            React.createElement(
              FormControl,
              { fullWidth: true, error: !!errors.ppr_product_id },
              React.createElement(InputLabel, { id: "product-select-label" }, "Seleccione un producto"),
              React.createElement(
                Select,
                {
                  labelId: "product-select-label",
                  id: "ppr_product_id",
                  value: formData.ppr_product_id,
                  label: "Seleccione un producto",
                  onChange: function (e) { setFormData({ ...formData, ppr_product_id: e.target.value }); },
                  disabled: dialogMode === 'view'
                },
                products.map(function (product) {
                  return React.createElement(
                    MenuItem,
                    { key: product.pro_id, value: product.pro_id },
                    product.pro_name
                  );
                })
              ),
              errors.ppr_product_id &&
                React.createElement(
                  Typography,
                  { variant: "caption", color: "error" },
                  errors.ppr_product_id
                )
            )
          ),
          React.createElement(
            Grid,
            { item: true, xs: 12 },
            React.createElement(CustomFormLabel, { htmlFor: "ppr_name" }, "Nombre *"),
            React.createElement(CustomTextField, {
              id: "ppr_name",
              fullWidth: true,
              value: formData.ppr_name,
              onChange: function (e) { setFormData({ ...formData, ppr_name: e.target.value }); },
              disabled: dialogMode === 'view',
              error: !!errors.ppr_name,
              helperText: errors.ppr_name,
              placeholder: "Nombre de la promoción"
            })
          ),
          React.createElement(
            Grid,
            { item: true, xs: 12 },
            React.createElement(CustomFormLabel, { htmlFor: "ppr_description" }, "Descripción"),
            React.createElement(CustomTextField, {
              id: "ppr_description",
              fullWidth: true,
              multiline: true,
              rows: 2,
              value: formData.ppr_description,
              onChange: function (e) { setFormData({ ...formData, ppr_description: e.target.value }); },
              disabled: dialogMode === 'view',
              placeholder: "Descripción breve"
            })
          ),
          React.createElement(
            Grid,
            { item: true, xs: 12, sm: 6 },
            React.createElement(CustomFormLabel, { htmlFor: "ppr_discount_percent" }, "% Descuento *"),
            React.createElement(CustomTextField, {
              id: "ppr_discount_percent",
              fullWidth: true,
              type: "number",
              value: formData.ppr_discount_percent,
              onChange: function (e) { setFormData({ ...formData, ppr_discount_percent: e.target.value }); },
              disabled: dialogMode === 'view',
              error: !!errors.ppr_discount_percent,
              helperText: errors.ppr_discount_percent,
              placeholder: "Porcentaje de descuento"
            })
          ),
          React.createElement(
            Grid,
            { item: true, xs: 12, sm: 6 },
            React.createElement(CustomFormLabel, { htmlFor: "ppr_extra_sessions" }, "Sesiones Extra *"),
            React.createElement(CustomTextField, {
              id: "ppr_extra_sessions",
              fullWidth: true,
              type: "number",
              value: formData.ppr_extra_sessions,
              onChange: function (e) { setFormData({ ...formData, ppr_extra_sessions: e.target.value }); },
              disabled: dialogMode === 'view',
              error: !!errors.ppr_extra_sessions,
              helperText: errors.ppr_extra_sessions,
              placeholder: "Sesiones extra"
            })
          ),
          React.createElement(
            Grid,
            { item: true, xs: 12, sm: 6 },
            React.createElement(CustomFormLabel, { htmlFor: "ppr_start_date" }, "Fecha de Inicio *"),
            React.createElement(CustomTextField, {
              id: "ppr_start_date",
              fullWidth: true,
              type: "date",
              value: formData.ppr_start_date,
              onChange: function (e) { setFormData({ ...formData, ppr_start_date: e.target.value }); },
              disabled: dialogMode === 'view',
              error: !!errors.ppr_start_date,
              helperText: errors.ppr_start_date,
              InputLabelProps: { shrink: true }
            })
          ),
          React.createElement(
            Grid,
            { item: true, xs: 12, sm: 6 },
            React.createElement(CustomFormLabel, { htmlFor: "ppr_end_date" }, "Fecha de Fin *"),
            React.createElement(CustomTextField, {
              id: "ppr_end_date",
              fullWidth: true,
              type: "date",
              value: formData.ppr_end_date,
              onChange: function (e) { setFormData({ ...formData, ppr_end_date: e.target.value }); },
              disabled: dialogMode === 'view',
              error: !!errors.ppr_end_date,
              helperText: errors.ppr_end_date,
              InputLabelProps: { shrink: true }
            })
          ),
          React.createElement(
            Grid,
            { item: true, xs: 12, sm: 6 },
            React.createElement(CustomFormLabel, { htmlFor: "ppr_state" }, "Estado *"),
            React.createElement(
              FormControl,
              { fullWidth: true },
              React.createElement(
                Select,
                {
                  id: "ppr_state",
                  value: formData.ppr_state ? "true" : "false",
                  onChange: function (e) { setFormData({ ...formData, ppr_state: e.target.value === "true" }); },
                  disabled: dialogMode === 'view'
                },
                React.createElement(MenuItem, { value: "true" }, "Activa"),
                React.createElement(MenuItem, { value: "false" }, "Inactiva")
              )
            )
          )
        )
      ),
      React.createElement(
        DialogActions,
        { sx: { p: 3 } },
        React.createElement(
          CustomOutlinedButton,
          { onClick: function () { setOpenDialog(false); } },
          dialogMode === 'view' ? 'Cerrar' : 'Cancelar'
        ),
        dialogMode !== 'view' &&
          React.createElement(
            Button,
            {
              variant: "contained",
              onClick: savePromotion,
              disabled: loading,
              startIcon: loading
                ? React.createElement(CircularProgress, { size: 16 })
                : dialogMode === 'create'
                ? React.createElement(IconPlus, null)
                : React.createElement(IconCheck, null)
            },
            loading
              ? 'Guardando...'
              : dialogMode === 'create'
              ? 'Crear Promoción'
              : 'Guardar Cambios'
          )
      )
    ),
    // Diálogo de confirmación de eliminación
    React.createElement(
      Dialog,
      {
        open: deleteDialog.open,
        onClose: function () { setDeleteDialog({ open: false, promotion: null, loading: false }); },
        maxWidth: "xs",
        fullWidth: true,
        TransitionComponent: Transition
      },
      React.createElement(
        DialogTitle,
        null,
        React.createElement(
          Stack,
          { direction: "row", alignItems: "center", spacing: 1 },
          React.createElement(IconExclamationMark, { color: "error" }),
          React.createElement(
            Typography,
            { variant: "h6", color: "error" },
            "Confirmar Eliminación"
          )
        )
      ),
      React.createElement(
        DialogContent,
        null,
        React.createElement(
          Typography,
          null,
          "¿Está seguro de que desea eliminar la promoción ",
          React.createElement("strong", null, deleteDialog.promotion && deleteDialog.promotion.ppr_name),
          "?"
        )
      ),
      React.createElement(
        DialogActions,
        { sx: { p: 3 } },
        React.createElement(
          CustomOutlinedButton,
          {
            onClick: function () { setDeleteDialog({ open: false, promotion: null, loading: false }); },
            disabled: deleteDialog.loading
          },
          "Cancelar"
        ),
        React.createElement(
          Button,
          {
            variant: "contained",
            color: "error",
            onClick: confirmDeletePromotion,
            disabled: deleteDialog.loading,
            startIcon: deleteDialog.loading
              ? React.createElement(CircularProgress, { size: 16 })
              : React.createElement(IconTrash, null)
          },
          deleteDialog.loading ? 'Eliminando...' : 'Eliminar Promoción'
        )
      )
    ),
    // Snackbar para mensajes
    React.createElement(
      Snackbar,
      {
        open: snackbar.open,
        autoHideDuration: 4000,
        onClose: function () { setSnackbar({ ...snackbar, open: false }); },
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      },
      React.createElement(
        Alert,
        {
          onClose: function () { setSnackbar({ ...snackbar, open: false }); },
          severity: snackbar.severity,
          variant: "filled"
        },
        typeof snackbar.message === 'string' ? snackbar.message : JSON.stringify(snackbar.message)
      )
    )
  );
}

export default PromotionsManagement;