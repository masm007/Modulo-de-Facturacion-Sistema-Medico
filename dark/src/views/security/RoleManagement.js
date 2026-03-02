import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  TextField,
  Alert,
  Chip,
  CircularProgress,
  Grid,
  Stack,
  Fade,
} from '@mui/material';
import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconShield,
  IconExclamationMark,
} from '@tabler/icons';

// Componente de transición
const Transition = React.forwardRef(function Transition(props, ref) {
  return <Fade ref={ref} {...props} />;
});

// Botón personalizado (como en el proyecto)
const CustomOutlinedButton = ({ children, ...props }) => (
  <Button variant="outlined" {...props}>
    {children}
  </Button>
);

const RoleManagement = () => {
  // Estados
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState('create'); // 'create' o 'edit'
  const [selectedRole, setSelectedRole] = useState(null);
  const [alert, setAlert] = useState({ show: false, message: '', severity: 'success' });
  
  // Estado para el diálogo de confirmación de eliminación
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    role: null,
    loading: false,
  });

  // Estados del formulario
  const [formData, setFormData] = useState({
    rol_name: '',
    rol_description: '',
  });

  // Obtener token de localStorage
  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    console.log('Token obtenido:', token); // Debug
    return {
      'Content-Type': 'application/json',
      tokenapp: token || '',
      Authorization: `Bearer ${token || ''}`, // Header adicional por si acaso
    };
  };

  // Cargar roles al montar el componente
  useEffect(() => {
    fetchRoles();
  }, []);

  // Función para obtener la lista de roles
  const fetchRoles = async () => {
    try {
      setLoading(true);
      console.log('Fetching roles from:', 'http://127.0.0.1:5000/RolSistem/list'); // Debug
      console.log('Headers:', getAuthHeaders()); // Debug

      const response = await fetch('http://127.0.0.1:5000/RolSistem/list', {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      console.log('Response status:', response.status); // Debug
      console.log('Response ok:', response.ok); // Debug

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText); // Debug
        throw new Error(`Error al obtener los roles: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log('Response data:', data); // Debug

      if (data.result) {
        setRoles(data.data || []);
        console.log('Roles loaded:', data.data?.length || 0); // Debug
      } else {
        throw new Error(data.message || 'Error al cargar roles');
      }
    } catch (error) {
      console.error('Error completo:', error);
      showAlert('Error al cargar los roles: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Función para mostrar alertas
  const showAlert = (message, severity = 'success') => {
    setAlert({ show: true, message, severity });
    setTimeout(() => {
      setAlert({ show: false, message: '', severity: 'success' });
    }, 5000);
  };

  // Abrir diálogo para crear nuevo rol
  const handleCreate = () => {
    setDialogMode('create');
    setFormData({
      rol_name: '',
      rol_description: '',
    });
    setDialogOpen(true);
  };

  // Abrir diálogo para editar rol
  const handleEdit = (role) => {
    setDialogMode('edit');
    setSelectedRole(role);
    setFormData({
      rol_id: role.rol_id,
      rol_name: role.rol_name,
      rol_description: role.rol_description,
    });
    setDialogOpen(true);
  };

  // Manejar cambios en el formulario
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // Guardar rol (crear o editar)
  const handleSave = async () => {
    try {
      // Validaciones
      if (!formData.rol_name.trim()) {
        showAlert('El nombre del rol es requerido', 'error');
        return;
      }

      const url =
        dialogMode === 'create'
          ? 'http://127.0.0.1:5000/RolSistem/insert'
          : 'http://127.0.0.1:5000/RolSistem/update';

      console.log('Saving role:', formData); // Debug
      console.log('URL:', url); // Debug

      const response = await fetch(url, {
        method: dialogMode === 'create' ? 'POST' : 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(formData),
      });

      console.log('Save response status:', response.status); // Debug

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Save error response:', errorText); // Debug
        throw new Error(`Error al guardar el rol: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log('Save response data:', data); // Debug

      if (data.result) {
        showAlert(
          dialogMode === 'create' ? 'Rol creado exitosamente' : 'Rol actualizado exitosamente',
        );
        setDialogOpen(false);
        fetchRoles(); // Recargar la lista
      } else {
        throw new Error(data.message || 'Error al guardar el rol');
      }
    } catch (error) {
      console.error('Error completo al guardar:', error);
      showAlert('Error al guardar: ' + error.message, 'error');
    }
  };

  // 🗑️ FUNCIÓN: Abrir confirmación de eliminación
  const openDeleteConfirmation = (role) => {
    setDeleteDialog({
      open: true,
      role: role,
      loading: false,
    });
  };

  // 🗑️ FUNCIÓN: Eliminar rol
  const confirmDeleteRole = async () => {
    if (!deleteDialog.role) return;

    console.log('🗑️ Iniciando eliminación de rol:', deleteDialog.role.rol_id);

    setDeleteDialog((prev) => ({ ...prev, loading: true }));

    try {
      const response = await fetch('http://127.0.0.1:5000/RolSistem/delete', {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          del_id: deleteDialog.role.rol_id,
        }),
      });

      console.log('📡 Delete response status:', response.status);

      const data = await response.json();
      console.log('📡 Delete response data:', data);

      if (response.ok && data.result) {
        showAlert('✅ Rol eliminado correctamente', 'success');
        setDeleteDialog({ open: false, role: null, loading: false });
        fetchRoles(); // Recargar lista
      } else {
        const errorMessage = data.message || 'Error desconocido del servidor';
        console.error('❌ Error del servidor en delete:', errorMessage);
        showAlert(`❌ Error al eliminar rol: ${errorMessage}`, 'error');
        setDeleteDialog((prev) => ({ ...prev, loading: false }));
      }
    } catch (error) {
      console.error('❌ Error completo en deleteRole:', error);
      showAlert(`❌ Error de conexión al eliminar: ${error.message}`, 'error');
      setDeleteDialog((prev) => ({ ...prev, loading: false }));
    }
  };

  // 🗑️ Cancelar eliminación
  const cancelDelete = () => {
    setDeleteDialog({ open: false, role: null, loading: false });
  };

  // Cerrar diálogo principal
  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedRole(null);
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconShield size={32} style={{ color: '#1976d2' }} />
          <Box>
            <Typography variant="h4" component="h1">
              Gestión de Roles
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Administra los roles del sistema de seguridad
            </Typography>
          </Box>
        </Box>
        <Button
          variant="contained"
          startIcon={<IconPlus />}
          onClick={handleCreate}
          sx={{ height: 'fit-content' }}
        >
          Nuevo Rol
        </Button>
      </Box>

      {/* Alertas */}
      {alert.show && (
        <Alert severity={alert.severity} sx={{ mb: 2 }}>
          {alert.message}
        </Alert>
      )}

      {/* Estadísticas */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total de Roles
              </Typography>
              <Typography variant="h4">{roles.length}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Roles Activos
              </Typography>
              <Typography variant="h4">{roles.length}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabla de roles */}
      <Card>
        <CardContent>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Nombre del Rol</TableCell>
                    <TableCell>Descripción</TableCell>
                    <TableCell>Estado</TableCell>
                    <TableCell>Fecha Creación</TableCell>
                    <TableCell align="center">Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {roles.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        <Typography color="text.secondary">No hay roles disponibles</Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    roles.map((role) => (
                      <TableRow key={role.rol_id} hover>
                        <TableCell>{role.rol_id}</TableCell>
                        <TableCell>
                          <Typography variant="subtitle2">{role.rol_name}</Typography>
                        </TableCell>
                        <TableCell>{role.rol_description || 'Sin descripción'}</TableCell>
                        <TableCell>
                          <Chip label="Activo" color="success" size="small" />
                        </TableCell>
                        <TableCell>
                          {role.rol_creation_date
                            ? new Date(role.rol_creation_date).toLocaleDateString()
                            : 'N/A'}
                        </TableCell>
                        <TableCell align="center">
                          <IconButton color="primary" onClick={() => handleEdit(role)} size="small">
                            <IconEdit />
                          </IconButton>
                          <IconButton color="error" onClick={() => openDeleteConfirmation(role)} size="small">
                            <IconTrash />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Diálogo para crear/editar rol */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{dialogMode === 'create' ? 'Crear Nuevo Rol' : 'Editar Rol'}</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <TextField
              fullWidth
              label="Nombre del Rol"
              name="rol_name"
              value={formData.rol_name}
              onChange={handleInputChange}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Descripción"
              name="rol_description"
              value={formData.rol_description}
              onChange={handleInputChange}
              margin="normal"
              multiline
              rows={3}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancelar</Button>
          <Button onClick={handleSave} variant="contained">
            {dialogMode === 'create' ? 'Crear' : 'Actualizar'}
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
            {deleteDialog.role && (
              <>
                ¿Está seguro de que desea eliminar el rol{' '}
                <strong>{deleteDialog.role.rol_name}</strong>?
                <br />
                <br />
                <Alert severity="warning" sx={{ mt: 2 }}>
                  <Typography variant="body2">
                    <strong>⚠️ Advertencia:</strong>
                    <br />
                    Esta acción marcará al rol como inactivo. El rol no estará disponible
                    para asignar a nuevos usuarios, pero los datos se conservarán en el sistema.
                    <br />
                    <br />
                    <strong>Datos del rol:</strong>
                    <br />• ID: {deleteDialog.role.rol_id}
                    <br />• Nombre: {deleteDialog.role.rol_name}
                    <br />• Descripción: {deleteDialog.role.rol_description || 'Sin descripción'}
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
            onClick={confirmDeleteRole}
            disabled={deleteDialog.loading}
            startIcon={deleteDialog.loading ? <CircularProgress size={16} /> : <IconTrash />}
          >
            {deleteDialog.loading ? 'Eliminando...' : 'Eliminar Rol'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default RoleManagement;