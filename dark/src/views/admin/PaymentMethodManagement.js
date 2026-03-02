import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Switch,
  FormControlLabel,
  IconButton,
  Chip,
  Box,
  Grid,
  Alert,
  LinearProgress,
  Tooltip,
  FormHelperText,
  Snackbar,
  CircularProgress,
  Stack,
  DialogContentText,
  Slide,
} from '@mui/material';

// Iconos
import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconEye,
  IconCreditCard,
  IconCash,
  IconBuildingBank,
  IconPhoto,
  IconFileText,
  IconAlertCircle,
  IconRefresh,
  IconExclamationMark,
} from '@tabler/icons';

// Componentes personalizados del proyecto
import CustomOutlinedButton from '../../components/forms/theme-elements/CustomOutlinedButton';

// Transition component para diálogos
const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const PaymentMethodManagement = () => {
  // ==========================================
  // 🔥 ESTADOS PRINCIPALES
  // ==========================================
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentMethod, setCurrentMethod] = useState({
    pme_name: '',
    pme_description: '',
    pme_require_references: false,
    pme_require_picture_proff: false,
    pme_state: true,
  });

  // 🗑️ Estados para confirmación de eliminación
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    method: null,
    loading: false,
  });

  // Estados de validación y debug
  const [errors, setErrors] = useState({});
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success', // 'success', 'error', 'warning', 'info'
  });
  const [debugInfo, setDebugInfo] = useState({
    tokenExists: false,
    tokenLength: 0,
    methodsLoaded: 0,
    lastLoad: null,
  });

  // ==========================================
  // 🔧 FUNCIONES DE UTILIDAD
  // ==========================================
  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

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

  const getRequestHeaders = () => {
    const token = getAuthToken();
    if (!token) return null;

    return {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      tokenapp: token,
    };
  };

  // ==========================================
  // 🔄 FUNCIONES DE DATOS
  // ==========================================
  // 📥 FUNCIÓN: Cargar métodos de pago
  const loadPaymentMethods = async () => {
    console.log('🔄 Iniciando carga de métodos de pago...');

    try {
      const headers = getRequestHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/admin/PaymentMethod/list', {
        method: 'GET',
        headers: headers,
      });

      console.log('📡 Respuesta métodos de pago - Status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error en respuesta métodos de pago:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ Datos de métodos de pago recibidos:', data);
      console.log('🔍 Estructura completa:', JSON.stringify(data, null, 2));

      if (data.result && data.data && data.data.result && Array.isArray(data.data.data)) {
        setPaymentMethods(data.data.data);
        setDebugInfo((prev) => ({ ...prev, methodsLoaded: data.data.data.length }));
        console.log(`✅ ${data.data.data.length} métodos de pago cargados`);
      } else {
        console.warn('⚠️ Respuesta métodos de pago sin datos válidos:', data);
        setPaymentMethods([]);
        showSnackbar('No se encontraron métodos de pago', 'warning');
      }
    } catch (error) {
      console.error('❌ Error completo cargando métodos de pago:', error);
      showSnackbar(`Error al cargar métodos de pago: ${error.message}`, 'error');
      setPaymentMethods([]);
    }
  };

  // ==========================================
  // 📝 FUNCIONES DE FORMULARIO
  // ==========================================
  const validateForm = () => {
    const newErrors = {};

    if (!currentMethod.pme_name?.trim()) {
      newErrors.pme_name = 'El nombre es requerido';
    } else if (currentMethod.pme_name.length > 40) {
      newErrors.pme_name = 'El nombre no puede exceder 40 caracteres';
    }

    if (!currentMethod.pme_description?.trim()) {
      newErrors.pme_description = 'La descripción es requerida';
    } else if (currentMethod.pme_description.length > 100) {
      newErrors.pme_description = 'La descripción no puede exceder 100 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      showSnackbar('Por favor, corrija los errores en el formulario', 'error');
      return;
    }

    console.log('💾 Iniciando guardado de método de pago...');
    setLoading(true);
    
    try {
      const headers = getRequestHeaders();
      if (!headers) {
        setLoading(false);
        return;
      }

      const url = editMode 
        ? 'http://127.0.0.1:5000/admin/PaymentMethod/update'
        : 'http://127.0.0.1:5000/admin/PaymentMethod/add';

      const method = editMode ? 'PATCH' : 'POST';

      // 🔧 DATOS PARA CREAR/EDITAR
      // ⚠️ IMPORTANTE: El backend NO acepta pme_state en update - solo se cambia via delete lógico
      let requestData = {
        pme_name: currentMethod.pme_name.trim(),
        pme_description: currentMethod.pme_description.trim(),
        pme_require_references: Boolean(currentMethod.pme_require_references),
        pme_require_picture_proff: Boolean(currentMethod.pme_require_picture_proff),
        user_process: 'admin',
      };

      // ✅ SOLO AGREGAR pme_id CUANDO SE ESTÁ EDITANDO
      // ❌ NO ENVIAR pme_state - el backend NO lo acepta en update
      if (editMode) {
        requestData.pme_id = currentMethod.pme_id;
      }
      // ✅ AL CREAR: el backend establece automáticamente pme_state como true

      console.log('🔍 Datos a enviar:', requestData);
      console.log('🔍 Modo:', editMode ? 'EDITAR (sin estado)' : 'CREAR');
      console.log('ℹ️ Nota: El estado solo se puede cambiar mediante eliminación lógica');

      const response = await fetch(url, {
        method: method,
        headers: headers,
        body: JSON.stringify(requestData),
      });

      console.log('📡 Response status:', response.status);

      const data = await response.json();
      console.log('📡 Response data:', data);

      // ✅ MISMA LÓGICA QUE PERSONMANAGEMENT
      if (response.ok && data.result) {
        showSnackbar(
          editMode 
            ? '✅ Método de pago actualizado correctamente' 
            : '✅ Método de pago creado correctamente',
          'success'
        );
        setOpenDialog(false);
        await loadPaymentMethods();
        resetForm();
      } else {
        const errorMessage = data.message || 'Error desconocido del servidor';
        console.error('❌ Error del servidor:', errorMessage);
        showSnackbar(`❌ Error al guardar método de pago: ${errorMessage}`, 'error');
      }
    } catch (error) {
      console.error('❌ Error completo en handleSave:', error);
      showSnackbar(`❌ Error de conexión: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (method) => {
    console.log('✏️ Editando método:', method);
    setCurrentMethod({
      pme_id: method.pme_id,
      pme_name: method.pme_name || '',
      pme_description: method.pme_description || '',
      pme_require_references: Boolean(method.pme_require_references),
      pme_require_picture_proff: Boolean(method.pme_require_picture_proff),
      pme_state: Boolean(method.pme_state),
    });
    setEditMode(true);
    setOpenDialog(true);
    setErrors({});
  };

  // 🗑️ FUNCIÓN: Iniciar eliminación
  const handleDeleteClick = (method) => {
    setDeleteDialog({
      open: true,
      method: method,
      loading: false,
    });
  };

  // 🗑️ FUNCIÓN: Cancelar eliminación
  const cancelDelete = () => {
    setDeleteDialog({
      open: false,
      method: null,
      loading: false,
    });
  };

  // 🗑️ FUNCIÓN: Confirmar eliminación
  const confirmDeleteMethod = async () => {
    if (!deleteDialog.method) return;

    console.log('🗑️ Iniciando eliminación de método de pago:', deleteDialog.method.pme_id);
    
    setDeleteDialog(prev => ({ ...prev, loading: true }));
    
    try {
      const headers = getRequestHeaders();
      if (!headers) {
        setDeleteDialog(prev => ({ ...prev, loading: false }));
        return;
      }

      const url = `http://127.0.0.1:5000/admin/PaymentMethod/delete/${deleteDialog.method.pme_id}`;
      console.log('🔍 URL para eliminación:', url);

      const response = await fetch(url, {
        method: 'DELETE',
        headers: headers,
      });

      console.log('📡 Delete response status:', response.status);

      const data = await response.json();
      console.log('📡 Response data:', data);

      // ✅ MISMA LÓGICA QUE PERSONMANAGEMENT
      if (response.ok && data.result) {
        showSnackbar('✅ Método de pago eliminado correctamente', 'success');
        await loadPaymentMethods();
        cancelDelete();
      } else {
        const errorMessage = data.message || 'Error desconocido al eliminar';
        console.error('❌ Error del servidor:', errorMessage);
        showSnackbar(`❌ Error al eliminar: ${errorMessage}`, 'error');
        setDeleteDialog(prev => ({ ...prev, loading: false }));
      }
    } catch (error) {
      console.error('❌ Error completo en eliminación:', error);
      showSnackbar(`❌ Error de conexión: ${error.message}`, 'error');
      setDeleteDialog(prev => ({ ...prev, loading: false }));
    }
  };

  const resetForm = () => {
    setCurrentMethod({
      pme_name: '',
      pme_description: '',
      pme_require_references: false,
      pme_require_picture_proff: false,
      pme_state: true,
    });
    setEditMode(false);
    setErrors({});
  };

  const handleNewMethod = () => {
    resetForm();
    setOpenDialog(true);
  };

  // ==========================================
  // 🔍 FUNCIONES DE BÚSQUEDA Y FILTRADO
  // ==========================================
  const filteredMethods = paymentMethods.filter((method) =>
    method.pme_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    method.pme_description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ==========================================
  // 🎨 FUNCIONES DE VISUALIZACIÓN
  // ==========================================
  const getMethodIcon = (methodName) => {
    const name = methodName?.toLowerCase() || '';
    if (name.includes('efectivo') || name.includes('cash')) return <IconCash size={20} />;
    if (name.includes('tarjeta') || name.includes('card')) return <IconCreditCard size={20} />;
    if (name.includes('banco') || name.includes('transfer')) return <IconBuildingBank size={20} />;
    return <IconCreditCard size={20} />;
  };

  const getStatusChip = (state) => (
    <Chip
      label={state ? 'Activo' : 'Inactivo'}
      color={state ? 'success' : 'error'}
      size="small"
      variant="outlined"
    />
  );

  // ==========================================
  // ⚡ EFECTOS
  // ==========================================
  useEffect(() => {
    console.log('🔄 Componente PaymentMethodManagement montado');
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
      await loadPaymentMethods();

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

  // ==========================================
  // 🎨 RENDERIZADO
  // ==========================================
  return (
    <Box sx={{ p: 3 }}>
      {/* 📋 Encabezado */}
      <Typography variant="h4" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
        <IconCreditCard size={32} />
        Gestión de Métodos de Pago
      </Typography>

      {/* 🐛 Debug info arriba */}
      {process.env.NODE_ENV === 'development' && (
        <Alert severity="info" sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>
            🔍 Información de Debug
          </Typography>
          <Typography variant="body2">
            • Token existe: {debugInfo.tokenExists ? '✅ Sí' : '❌ No'}
            <br />• Longitud token: {debugInfo.tokenLength} caracteres
            <br />• Métodos cargados: {debugInfo.methodsLoaded}
            <br />• Última carga: {debugInfo.lastLoad || 'Nunca'}
          </Typography>
          <Box sx={{ mt: 2 }}>
            <Button size="small" onClick={loadPaymentMethods} startIcon={<IconRefresh />}>
              Recargar Todo
            </Button>
          </Box>
        </Alert>
      )}

      {/* 🔄 Indicador de carga */}
      {loading && <LinearProgress sx={{ mb: 2 }} />}

      {/* 📊 Estadísticas rápidas */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="primary.main">
                {paymentMethods.length}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Total Métodos
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="success.main">
                {paymentMethods.filter(m => m.pme_state !== false).length}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Métodos Activos
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="info.main">
                {paymentMethods.filter(m => m.pme_require_picture_proff).length}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Requieren Comprobante
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="warning.main">
                {paymentMethods.filter(m => m.pme_require_references).length}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Requieren Referencias
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* 🔍 Controles superiores */}
      <Box sx={{ mb: 3, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        <TextField
          placeholder="Buscar métodos de pago..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          variant="outlined"
          size="small"
          sx={{ minWidth: 300, flexGrow: 1 }}
        />
        <Button
          variant="contained"
          startIcon={<IconPlus />}
          onClick={handleNewMethod}
          color="primary"
        >
          Nuevo Método
        </Button>
      </Box>

      {/* 📋 Tabla de métodos de pago */}
      <Card>
        <CardContent>
          <TableContainer component={Paper} elevation={0}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Método</TableCell>
                  <TableCell>Descripción</TableCell>
                  <TableCell align="center">Requiere Referencias</TableCell>
                  <TableCell align="center">Requiere Comprobante</TableCell>
                  <TableCell align="center">Estado</TableCell>
                  <TableCell align="center">Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredMethods.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <Typography variant="body2" color="textSecondary" sx={{ py: 4 }}>
                        {loading ? 'Cargando métodos de pago...' : 'No se encontraron métodos de pago'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredMethods.map((method) => (
                    <TableRow key={method.pme_id} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {getMethodIcon(method.pme_name)}
                          <Typography variant="body2" fontWeight="medium">
                            {method.pme_name}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="textSecondary">
                          {method.pme_description}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        {method.pme_require_references ? (
                          <Chip icon={<IconFileText size={16} />} label="Sí" color="primary" size="small" />
                        ) : (
                          <Chip label="No" color="default" size="small" />
                        )}
                      </TableCell>
                      <TableCell align="center">
                        {method.pme_require_picture_proff ? (
                          <Chip icon={<IconPhoto size={16} />} label="Sí" color="secondary" size="small" />
                        ) : (
                          <Chip label="No" color="default" size="small" />
                        )}
                      </TableCell>
                      <TableCell align="center">
                        {getStatusChip(method.pme_state)}
                      </TableCell>
                      <TableCell align="center">
                        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                          <Tooltip title="Editar">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => handleEdit(method)}
                            >
                              <IconEdit size={18} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Eliminar">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDeleteClick(method)}
                            >
                              <IconTrash size={18} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* 📝 Dialog para crear/editar método */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconCreditCard />
            {editMode ? 'Editar Método de Pago' : 'Nuevo Método de Pago'}
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Nombre del método */}
            <TextField
              label="Nombre del Método *"
              value={currentMethod.pme_name}
              onChange={(e) => setCurrentMethod({ ...currentMethod, pme_name: e.target.value })}
              error={!!errors.pme_name}
              helperText={errors.pme_name || `${currentMethod.pme_name.length}/40 caracteres`}
              fullWidth
              variant="outlined"
            />

            {/* Descripción */}
            <TextField
              label="Descripción *"
              value={currentMethod.pme_description}
              onChange={(e) => setCurrentMethod({ ...currentMethod, pme_description: e.target.value })}
              error={!!errors.pme_description}
              helperText={errors.pme_description || `${currentMethod.pme_description.length}/100 caracteres`}
              fullWidth
              multiline
              rows={3}
              variant="outlined"
            />

            {/* Configuraciones */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={currentMethod.pme_require_references}
                    onChange={(e) => setCurrentMethod({ ...currentMethod, pme_require_references: e.target.checked })}
                    color="primary"
                  />
                }
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <IconFileText size={18} />
                    Requiere Referencias
                  </Box>
                }
              />
              <FormHelperText>
                Indica si este método de pago requiere información adicional o referencias
              </FormHelperText>

              <FormControlLabel
                control={
                  <Switch
                    checked={currentMethod.pme_require_picture_proff}
                    onChange={(e) => setCurrentMethod({ ...currentMethod, pme_require_picture_proff: e.target.checked })}
                    color="secondary"
                  />
                }
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <IconPhoto size={18} />
                    Requiere Comprobante Fotográfico
                  </Box>
                }
              />
              <FormHelperText>
                Indica si este método requiere subir una foto del comprobante de pago
              </FormHelperText>

              {/* Mostrar estado actual pero sin permitir edición */}
              {editMode && (
                <Alert severity="info" sx={{ mt: 1 }}>
                  <Typography variant="body2">
                    <strong>Estado actual:</strong> {currentMethod.pme_state ? '✅ Activo' : '❌ Inactivo'}
                    <br />
                    <small>
                      Nota: El estado no se puede modificar desde aquí. 
                      Para desactivar un método, debe eliminarlo desde la tabla.
                    </small>
                  </Typography>
                </Alert>
              )}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <CustomOutlinedButton onClick={() => setOpenDialog(false)} disabled={loading}>
            Cancelar
          </CustomOutlinedButton>
          <Button onClick={handleSave} variant="contained" disabled={loading}>
            {loading ? 'Guardando...' : (editMode ? 'Actualizar' : 'Crear')}
          </Button>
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
            {deleteDialog.method && (
              <>
                ¿Está seguro de que desea eliminar el método de pago{' '}
                <strong>"{deleteDialog.method.pme_name}"</strong>?
                <br />
                <br />
                <Alert severity="warning" sx={{ mt: 2 }}>
                  <Typography variant="body2">
                    <strong>⚠️ Advertencia:</strong>
                    <br />
                    Esta acción marcará el método de pago como inactivo. Los datos se conservarán en el
                    sistema pero el método no aparecerá disponible para nuevos pagos.
                    <br />
                    <br />
                    <strong>Datos del método:</strong>
                    <br />• Nombre: {deleteDialog.method.pme_name}
                    <br />• Descripción: {deleteDialog.method.pme_description}
                    <br />• Requiere referencias: {deleteDialog.method.pme_require_references ? 'Sí' : 'No'}
                    <br />• Requiere comprobante: {deleteDialog.method.pme_require_picture_proff ? 'Sí' : 'No'}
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
            onClick={confirmDeleteMethod}
            disabled={deleteDialog.loading}
            startIcon={deleteDialog.loading ? <CircularProgress size={16} /> : <IconTrash />}
          >
            {deleteDialog.loading ? 'Eliminando...' : 'Eliminar Método'}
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
    </Box>
  );
};

export default PaymentMethodManagement;