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
  TextField,
  Alert,
  Chip,
  CircularProgress,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Checkbox,
  Snackbar,
  Stack,
  Tooltip,
  DialogContentText,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Menu as MenuIcon,
  Folder as FolderIcon,
  Link as LinkIcon,
  People as PeopleIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  Refresh as RefreshIcon,
  Assignment as AssignmentIcon,
  Warning as WarningIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';

// Imports de componentes
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from '../../components/container/PageContainer';

const MenuManagement = () => {
  // Estados principales
  const [menus, setMenus] = useState([]);
  const [modules, setModules] = useState([]);
  const [roles, setRoles] = useState([]);
  const [menuRoles, setMenuRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState('create');
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [tabValue, setTabValue] = useState(0);

  // Estados para asignación de roles
  const [roleAssignDialog, setRoleAssignDialog] = useState(false);
  const [selectedMenuForRole, setSelectedMenuForRole] = useState(null);
  const [assignedRoles, setAssignedRoles] = useState([]);

  // Estados adicionales
  const [users, setUsers] = useState([]);
  const [myMenus, setMyMenus] = useState([]);
  const [myMenusDialog, setMyMenusDialog] = useState(false);

  // Estados para vista de menús por usuario
  const [userMenusDialog, setUserMenusDialog] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [userMenus, setUserMenus] = useState([]);

  // Estados para confirmación de eliminación
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    menu: null,
    loading: false,
  });

  // Estados para mensajes
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info',
  });

  const [formData, setFormData] = useState({
    menu_name: '',
    menu_order: 1,
    menu_module_id: '',
    menu_parent_id: '',
    menu_icon_name: '',
    menu_href: '',
    menu_url: '',
    menu_state: true,
  });
  const [errors, setErrors] = useState({});

  const BCrumb = [{ to: '/', title: 'Home' }, { title: 'Gestión de Menús' }];

  // Funciones de utilidad
  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    if (!token) {
      showSnackbar('Token no encontrado. Por favor, inicia sesión.', 'error');
      return null;
    }

    return {
      'Content-Type': 'application/json',
      tokenapp: token,
    };
  };

  const extractData = (response) => {
    if (response.data && Array.isArray(response.data)) {
      return response.data;
    }
    if (response.data && response.data.data && Array.isArray(response.data.data)) {
      return response.data.data;
    }
    return response.data || [];
  };

  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  // Función para cargar menús
  const fetchMenus = async () => {
    try {
      const headers = getAuthHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/Menu/list', {
        method: 'GET',
        headers: headers,
      });

      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}`);
      }

      const data = await response.json();

      if (data.result) {
        const menuData = extractData(data);
        setMenus(menuData);
        showSnackbar('Menús cargados exitosamente', 'success');
      } else {
        throw new Error(data.message || 'Error al cargar menús');
      }
    } catch (error) {
      console.error('❌ Error fetching menus:', error);
      showSnackbar('Error al cargar los menús: ' + error.message, 'error');
      setMenus([]);
    }
  };

  const fetchUsers = async () => {
    try {
      const headers = getAuthHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/user/list', {
        method: 'GET',
        headers: headers,
      });

      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}`);
      }

      const data = await response.json();

      if (data.result) {
        const userData = extractData(data);
        setUsers(userData);
      } else {
        throw new Error(data.message || 'Error al cargar usuarios');
      }
    } catch (error) {
      console.error('❌ Error fetching users:', error);
      showSnackbar('Error al cargar usuarios: ' + error.message, 'error');
    }
  };

  // Función para obtener menús por usuario con validación
  const fetchUserMenus = async (userId) => {
    try {
      const headers = getAuthHeaders();
      if (!headers) return;

      // Verificar que el usuario existe
      const userExists = users.find(u => u.user_id == userId);
      if (!userExists) {
        showSnackbar('El usuario seleccionado no existe', 'warning');
        setUserMenus([]);
        return;
      }

      const response = await fetch(`http://127.0.0.1:5000/Menu/user/${userId}`, {
        method: 'GET',
        headers: headers,
      });

      if (!response.ok) {
        if (response.status === 500) {
          showSnackbar('Usuario sin menús asignados o sin roles', 'warning');
          setUserMenus([]);
          return;
        }
        throw new Error(`HTTP Error ${response.status}`);
      }

      const data = await response.json();
      
      if (data.result) {
        setUserMenus(data.data || []);
        showSnackbar('Menús del usuario cargados exitosamente', 'success');
      } else {
        showSnackbar(data.message || 'Usuario sin menús asignados', 'warning');
        setUserMenus([]);
      }
    } catch (error) {
      console.error('❌ Error fetching user menus:', error);
      showSnackbar('Error al cargar menús del usuario: ' + error.message, 'error');
      setUserMenus([]);
    }
  };

  // Función para obtener mis menús
  const fetchMyMenus = async () => {
    try {
      const headers = getAuthHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/Menu/my-menus', {
        method: 'GET',
        headers: headers,
      });

      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}`);
      }

      const data = await response.json();

      if (data.result) {
        setMyMenus(data.data || []);
        setMyMenusDialog(true);
        showSnackbar('Tus menús cargados exitosamente', 'success');
        return data.data;
      } else {
        throw new Error(data.message || 'Error al cargar tus menús');
      }
    } catch (error) {
      console.error('❌ Error fetching my menus:', error);
      showSnackbar('Error al cargar tus menús: ' + error.message, 'error');
      return [];
    }
  };

  const fetchModules = async () => {
    try {
      const headers = getAuthHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/Module/list', {
        method: 'GET',
        headers: headers,
      });

      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}`);
      }

      const data = await response.json();

      if (data.result) {
        const moduleData = extractData(data);
        setModules(moduleData);
      } else {
        throw new Error(data.message || 'Error al cargar módulos');
      }
    } catch (error) {
      console.error('❌ Error fetching modules:', error);
      showSnackbar('Error al cargar módulos: ' + error.message, 'error');
    }
  };

  const fetchRoles = async () => {
    try {
      const headers = getAuthHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/RolSistem/list', {
        method: 'GET',
        headers: headers,
      });

      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}`);
      }

      const data = await response.json();

      if (data.result) {
        const roleData = extractData(data);
        setRoles(roleData);
      } else {
        throw new Error(data.message || 'Error al cargar roles');
      }
    } catch (error) {
      console.error('❌ Error fetching roles:', error);
      showSnackbar('Error al cargar roles: ' + error.message, 'error');
    }
  };

  const fetchMenuRoles = async () => {
    try {
      const headers = getAuthHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/MenuRol/list', {
        method: 'GET',
        headers: headers,
      });

      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}`);
      }

      const data = await response.json();

      if (data.result) {
        const menuRoleData = extractData(data);
        setMenuRoles(menuRoleData);
      } else {
        throw new Error(data.message || 'Error al cargar asignaciones');
      }
    } catch (error) {
      console.error('❌ Error fetching menu roles:', error);
      showSnackbar('Error al cargar asignaciones: ' + error.message, 'error');
    }
  };

  // useEffect para cargar datos iniciales
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([
        fetchMenus(),
        fetchModules(),
        fetchRoles(),
        fetchMenuRoles(),
        fetchUsers(),
      ]);
      setLoading(false);
    };

    loadData();
  }, []);

  // Función para crear/editar menú
  const handleSaveMenu = async () => {
    try {
      const headers = getAuthHeaders();
      if (!headers) return;

      // Validaciones
      const newErrors = {};
      if (!formData.menu_name.trim()) {
        newErrors.menu_name = 'Nombre del menú es requerido';
      }
      if (!formData.menu_module_id) {
        newErrors.menu_module_id = 'Módulo es requerido';
      }

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        return;
      }

      const url = dialogMode === 'create' 
        ? 'http://127.0.0.1:5000/Menu/insert'
        : 'http://127.0.0.1:5000/Menu/update';
      
      const method = dialogMode === 'create' ? 'POST' : 'PATCH';
      
      const body = dialogMode === 'create' 
        ? {
            menu_name: formData.menu_name,
            menu_order: formData.menu_order,
            menu_module_id: formData.menu_module_id,
            menu_parent_id: formData.menu_parent_id || null,
            menu_icon_name: formData.menu_icon_name,
            menu_href: formData.menu_href,
            menu_url: formData.menu_url,
          }
        : {
            menu_id: selectedMenu.menu_id,
            menu_name: formData.menu_name,
            menu_order: formData.menu_order,
            menu_module_id: formData.menu_module_id,
            menu_parent_id: formData.menu_parent_id || null,
            menu_icon_name: formData.menu_icon_name,
            menu_href: formData.menu_href,
            menu_url: formData.menu_url,
          };

      const response = await fetch(url, {
        method: method,
        headers: headers,
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}`);
      }

      const data = await response.json();

      if (data.result) {
        showSnackbar(
          dialogMode === 'create' ? 'Menú creado exitosamente' : 'Menú actualizado exitosamente', 
          'success'
        );
        setDialogOpen(false);
        resetForm();
        fetchMenus();
      } else {
        throw new Error(data.message || 'Error al guardar menú');
      }
    } catch (error) {
      console.error('❌ Error saving menu:', error);
      showSnackbar('Error al guardar menú: ' + error.message, 'error');
    }
  };

  // Función para eliminar menú
  const handleDeleteMenu = async () => {
    try {
      setDeleteDialog(prev => ({ ...prev, loading: true }));
      const headers = getAuthHeaders();
      if (!headers) return;

      const response = await fetch('http://127.0.0.1:5000/Menu/delete', {
        method: 'PATCH',
        headers: headers,
        body: JSON.stringify({
          del_id: deleteDialog.menu.menu_id
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}`);
      }

      const data = await response.json();

      if (data.result) {
        showSnackbar('Menú eliminado exitosamente', 'success');
        setDeleteDialog({ open: false, menu: null, loading: false });
        fetchMenus();
      } else {
        throw new Error(data.message || 'Error al eliminar menú');
      }
    } catch (error) {
      console.error('❌ Error deleting menu:', error);
      showSnackbar('Error al eliminar menú: ' + error.message, 'error');
    } finally {
      setDeleteDialog(prev => ({ ...prev, loading: false }));
    }
  };

  // Función para guardar asignación de roles
  const handleSaveRoleAssignment = async () => {
    try {
      const headers = getAuthHeaders();
      if (!headers) return;

      // Obtener roles actuales del menú
      const currentRoles = menuRoles
        .filter(mr => mr.menu_id === selectedMenuForRole.menu_id)
        .map(mr => mr.rol_id);

      // Roles a agregar
      const rolesToAdd = assignedRoles.filter(roleId => !currentRoles.includes(roleId));
      
      // Roles a eliminar
      const rolesToRemove = currentRoles.filter(roleId => !assignedRoles.includes(roleId));

      // Agregar nuevos roles
      for (const roleId of rolesToAdd) {
        const response = await fetch('http://127.0.0.1:5000/MenuRol/insert', {
          method: 'POST',
          headers: headers,
          body: JSON.stringify({
            menu_id: selectedMenuForRole.menu_id,
            rol_id: roleId
          }),
        });

        if (!response.ok) {
          throw new Error(`Error adding role ${roleId}`);
        }
      }

      // Eliminar roles no seleccionados
      for (const roleId of rolesToRemove) {
        const menuRoleRecord = menuRoles.find(
          mr => mr.menu_id === selectedMenuForRole.menu_id && mr.rol_id === roleId
        );
        
        if (menuRoleRecord) {
          const response = await fetch('http://127.0.0.1:5000/MenuRol/delete', {
            method: 'PATCH',
            headers: headers,
            body: JSON.stringify({
              del_id: menuRoleRecord.registro_id
            }),
          });

          if (!response.ok) {
            throw new Error(`Error removing role ${roleId}`);
          }
        }
      }

      showSnackbar('Roles asignados exitosamente', 'success');
      setRoleAssignDialog(false);
      fetchMenuRoles();
    } catch (error) {
      console.error('❌ Error saving role assignment:', error);
      showSnackbar('Error al asignar roles: ' + error.message, 'error');
    }
  };

  // Función para renderizar vista de menús jerárquicos
  const renderMenusView = (menusData) => {
    if (!menusData || menusData.length === 0) {
      return <Typography>No hay menús asignados</Typography>;
    }

    return (
      <Box>
        {menusData.map((module) => (
          <Card key={module.mod_id || module.mod_name} sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                <FolderIcon sx={{ mr: 1 }} />
                {module.mod_name}
              </Typography>

              {module.menus && module.menus.length > 0 ? (
                <List dense>
                  {module.menus.map((menu) => (
                    <React.Fragment key={menu.menu_id}>
                      <ListItem>
                        <ListItemIcon>
                          <MenuIcon />
                        </ListItemIcon>
                        <ListItemText 
                          primary={menu.menu_name} 
                          secondary={menu.menu_href || menu.menu_url} 
                        />
                      </ListItem>

                      {/* Renderizar submenús */}
                      {menu.children && menu.children.length > 0 && (
                        <Box sx={{ ml: 4 }}>
                          {menu.children.map((submenu) => (
                            <ListItem key={submenu.menu_id}>
                              <ListItemIcon>
                                <LinkIcon fontSize="small" />
                              </ListItemIcon>
                              <ListItemText
                                primary={submenu.menu_name}
                                secondary={submenu.menu_href || submenu.menu_url}
                              />
                            </ListItem>
                          ))}
                        </Box>
                      )}
                    </React.Fragment>
                  ))}
                </List>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No hay menús en este módulo
                </Typography>
              )}
            </CardContent>
          </Card>
        ))}
      </Box>
    );
  };

  const resetForm = () => {
    setFormData({
      menu_name: '',
      menu_order: 1,
      menu_module_id: '',
      menu_parent_id: '',
      menu_icon_name: '',
      menu_href: '',
      menu_url: '',
      menu_state: true,
    });
    setErrors({});
    setSelectedMenu(null);
  };

  const getModuleName = (moduleId) => {
    const module = modules.find((m) => m.mod_id === moduleId);
    return module ? module.mod_name : 'N/A';
  };

  const getParentMenuName = (parentId) => {
    if (!parentId || parentId === '' || parentId === 0) return 'Principal';
    const parentMenu = menus.find((m) => m.menu_id === parentId);
    return parentMenu ? parentMenu.menu_name : 'N/A';
  };

  const renderStatusChip = (isActive) => {
    return (
      <Chip
        variant="outlined"
        sx={{
          backgroundColor: isActive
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

  if (loading) {
    return (
      <PageContainer title="Gestión de Menús" description="Cargando...">
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title="Gestión de Menús"
      description="Administración de menús del sistema CERAGEN"
    >
      <Breadcrumb title="Gestión de Menús" items={BCrumb} />

      {/* Panel de acciones principales */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Stack direction="row" spacing={2} flexWrap="wrap">
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                setDialogMode('create');
                resetForm();
                setDialogOpen(true);
              }}
            >
              Nuevo Menú
            </Button>

            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={() => {
                fetchMenus();
                fetchMenuRoles();
              }}
            >
              Actualizar
            </Button>

            <Button variant="outlined" startIcon={<ViewIcon />} onClick={fetchMyMenus}>
              Ver Mis Menús
            </Button>

            <Button
              variant="outlined"
              startIcon={<PeopleIcon />}
              onClick={() => setUserMenusDialog(true)}
            >
              Ver Menús por Usuario
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* Navegación por pestañas */}
      <Card>
        <CardContent>
          <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
            <Tab label="Lista de Menús" />
            <Tab label="Asignaciones por Rol" />
          </Tabs>

          {/* Contenido de pestañas */}
          {tabValue === 0 && (
            <Box sx={{ mt: 3 }}>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>ID</TableCell>
                      <TableCell>Nombre</TableCell>
                      <TableCell>Módulo</TableCell>
                      <TableCell>Orden</TableCell>
                      <TableCell>Menú Padre</TableCell>
                      <TableCell>Estado</TableCell>
                      <TableCell>Acciones</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {menus.map((menu) => (
                      <TableRow key={menu.menu_id}>
                        <TableCell>{menu.menu_id}</TableCell>
                        <TableCell>
                          <Box display="flex" alignItems="center">
                            {menu.menu_icon_name && (
                              <Box sx={{ mr: 1, fontSize: '1.2em' }}>{menu.menu_icon_name}</Box>
                            )}
                            {menu.menu_name}
                          </Box>
                        </TableCell>
                        <TableCell>{getModuleName(menu.menu_module_id)}</TableCell>
                        <TableCell>{menu.menu_order}</TableCell>
                        <TableCell>{getParentMenuName(menu.menu_parent_id)}</TableCell>
                        <TableCell>{renderStatusChip(menu.menu_state)}</TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1}>
                            <Tooltip title="Editar">
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setSelectedMenu(menu);
                                  setFormData({
                                    menu_name: menu.menu_name,
                                    menu_order: menu.menu_order,
                                    menu_module_id: menu.menu_module_id,
                                    menu_parent_id: menu.menu_parent_id || '',
                                    menu_icon_name: menu.menu_icon_name || '',
                                    menu_href: menu.menu_href || '',
                                    menu_url: menu.menu_url || '',
                                    menu_state: menu.menu_state,
                                  });
                                  setDialogMode('edit');
                                  setDialogOpen(true);
                                }}
                              >
                                <EditIcon />
                              </IconButton>
                            </Tooltip>

                            <Tooltip title="Asignar Roles">
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setSelectedMenuForRole(menu);
                                  const menuRolesForMenu = menuRoles.filter(
                                    (mr) => mr.menu_id === menu.menu_id,
                                  );
                                  setAssignedRoles(menuRolesForMenu.map((mr) => mr.rol_id));
                                  setRoleAssignDialog(true);
                                }}
                              >
                                <AssignmentIcon />
                              </IconButton>
                            </Tooltip>

                            <Tooltip title="Eliminar">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => {
                                  setDeleteDialog({
                                    open: true,
                                    menu: menu,
                                    loading: false,
                                  });
                                }}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}

          {tabValue === 1 && (
            <Box sx={{ mt: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Roles y sus Menús Asignados
              </Typography>
              <Grid container spacing={2}>
                {roles.map((role) => (
                  <Grid item xs={12} md={6} key={role.rol_id}>
                    <Card>
                      <CardContent>
                        <Typography
                          variant="h6"
                          sx={{ mb: 2, display: 'flex', alignItems: 'center' }}
                        >
                          <PeopleIcon sx={{ mr: 1 }} />
                          {role.rol_name}
                        </Typography>
                        <List dense>
                          {menus
                            .filter((menu) =>
                              menuRoles.some(
                                (mr) => mr.menu_id === menu.menu_id && mr.rol_id === role.rol_id,
                              ),
                            )
                            .map((menu) => (
                              <ListItem key={menu.menu_id}>
                                <ListItemIcon>
                                  <MenuIcon fontSize="small" />
                                </ListItemIcon>
                                <ListItemText
                                  primary={menu.menu_name}
                                  secondary={getModuleName(menu.menu_module_id)}
                                />
                              </ListItem>
                            ))}
                          {menus.filter((menu) =>
                            menuRoles.some(
                              (mr) => mr.menu_id === menu.menu_id && mr.rol_id === role.rol_id,
                            ),
                          ).length === 0 && (
                            <ListItem>
                              <ListItemText
                                primary="Sin menús asignados"
                                secondary="Este rol no tiene menús asignados"
                              />
                            </ListItem>
                          )}
                        </List>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Modal para Crear/Editar Menú */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {dialogMode === 'create' ? 'Crear Nuevo Menú' : 'Editar Menú'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Nombre del Menú"
                  value={formData.menu_name}
                  onChange={(e) => setFormData({...formData, menu_name: e.target.value})}
                  error={!!errors.menu_name}
                  helperText={errors.menu_name}
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Orden"
                  type="number"
                  value={formData.menu_order}
                  onChange={(e) => setFormData({...formData, menu_order: parseInt(e.target.value) || 1})}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth required error={!!errors.menu_module_id}>
                  <InputLabel>Módulo</InputLabel>
                  <Select
                    value={formData.menu_module_id}
                    onChange={(e) => setFormData({...formData, menu_module_id: e.target.value})}
                    label="Módulo"
                  >
                    {modules.map((module) => (
                      <MenuItem key={module.mod_id} value={module.mod_id}>
                        {module.mod_name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Menú Padre (Opcional)</InputLabel>
                  <Select
                    value={formData.menu_parent_id}
                    onChange={(e) => setFormData({...formData, menu_parent_id: e.target.value})}
                    label="Menú Padre (Opcional)"
                  >
                    <MenuItem value="">Ninguno (Menú Principal)</MenuItem>
                    {menus
                      .filter(menu => menu.menu_id !== selectedMenu?.menu_id)
                      .map((menu) => (
                      <MenuItem key={menu.menu_id} value={menu.menu_id}>
                        {menu.menu_name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Icono"
                  value={formData.menu_icon_name}
                  onChange={(e) => setFormData({...formData, menu_icon_name: e.target.value})}
                  placeholder="ej: fas fa-home"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="HREF"
                  value={formData.menu_href}
                  onChange={(e) => setFormData({...formData, menu_href: e.target.value})}
                  placeholder="ej: /dashboard"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="URL"
                  value={formData.menu_url}
                  onChange={(e) => setFormData({...formData, menu_url: e.target.value})}
                  placeholder="ej: http://localhost:3000/dashboard"
                />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.menu_state}
                      onChange={(e) => setFormData({...formData, menu_state: e.target.checked})}
                    />
                  }
                  label="Menú Activo"
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleSaveMenu}>
            {dialogMode === 'create' ? 'Crear' : 'Actualizar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal para Asignar Roles */}
      <Dialog open={roleAssignDialog} onClose={() => setRoleAssignDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Asignar Roles - {selectedMenuForRole?.menu_name}
        </DialogTitle>
        <DialogContent>
          <List>
            {roles.map((role) => (
              <ListItem key={role.rol_id} button onClick={() => {
                const newAssignedRoles = assignedRoles.includes(role.rol_id)
                  ? assignedRoles.filter(id => id !== role.rol_id)
                  : [...assignedRoles, role.rol_id];
                setAssignedRoles(newAssignedRoles);
              }}>
                <ListItemIcon>
                  <Checkbox
                    edge="start"
                    checked={assignedRoles.includes(role.rol_id)}
                    tabIndex={-1}
                    disableRipple
                  />
                </ListItemIcon>
                <ListItemText primary={role.rol_name} secondary={role.rol_description} />
              </ListItem>
            ))}
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRoleAssignDialog(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleSaveRoleAssignment}>
            Guardar Asignaciones
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal para Ver Mis Menús */}
      <Dialog open={myMenusDialog} onClose={() => setMyMenusDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Mis Menús Asignados</DialogTitle>
        <DialogContent>
          {renderMenusView(myMenus)}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMyMenusDialog(false)}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      {/* Modal para Ver Menús por Usuario */}
      <Dialog
        open={userMenusDialog}
        onClose={() => setUserMenusDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Menús por Usuario</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mb: 2, mt: 1 }}>
            <InputLabel>Seleccionar Usuario</InputLabel>
            <Select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              label="Seleccionar Usuario"
            >
              {users.map((user) => (
                <MenuItem key={user.user_id} value={user.user_id}>
                  {user.user_login_id} - {user.user_mail}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Button
            variant="contained"
            onClick={() => {
              if (selectedUserId) {
                fetchUserMenus(selectedUserId);
              }
            }}
            disabled={!selectedUserId}
            sx={{ mb: 2 }}
          >
            Cargar Menús
          </Button>

          {renderMenusView(userMenus)}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUserMenusDialog(false)}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      {/* Modal de Confirmación para Eliminar */}
      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, menu: null, loading: false })}>
        <DialogTitle>Confirmar Eliminación</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Está seguro que desea eliminar el menú "{deleteDialog.menu?.menu_name}"?
            Esta acción no se puede deshacer.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, menu: null, loading: false })}>
            Cancelar
          </Button>
          <Button 
            color="error" 
            variant="contained" 
            onClick={handleDeleteMenu}
            disabled={deleteDialog.loading}
          >
            {deleteDialog.loading ? <CircularProgress size={20} /> : 'Eliminar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar para mensajes */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </PageContainer>
  );
};

export default MenuManagement;