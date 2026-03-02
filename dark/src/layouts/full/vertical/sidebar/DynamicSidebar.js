import React, { useState, useEffect } from 'react';
import { Box, List, useMediaQuery, CircularProgress, Alert } from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { toggleMobileSidebar } from 'src/store/customizer/CustomizerSlice';
import { useLocation } from 'react-router';
import NavItem from './NavItem';
import NavCollapse from './NavCollapse';
import NavGroup from './NavGroup/NavGroup';
import {
  IconAperture,
  IconShield,
  IconUserCircle,
  IconUsers,
  IconKey,
  IconMenu2,
  IconStethoscope,
  IconHeartbeat,
  IconMedicalCross,
  IconCalendar,
  IconPackage,
  IconPercentage,
  IconCash,
  IconChartBar,
  IconBuilding,
  IconClipboardList,
  IconVirus,
  IconAlertTriangle,
  IconCalendarEvent,
  IconDiscount2,
  IconCreditCard,
  IconReportMedical
} from '@tabler/icons';

const DynamicSidebar = () => {
  const { pathname } = useLocation();
  const pathDirect = pathname;
  const pathWithoutLastPart = pathname.slice(0, pathname.lastIndexOf('/'));
  const customizer = useSelector((state) => state.customizer);
  const lgUp = useMediaQuery((theme) => theme.breakpoints.up('lg'));
  const hideMenu = lgUp ? customizer.isCollapse && !customizer.isSidebarHover : '';
  const dispatch = useDispatch();

  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Función para obtener menús del usuario actual
  const fetchUserMenus = async () => {
    try {
      console.log('🔄 DynamicSidebar: Cargando menús del usuario...');
      
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Token no encontrado');
        return;
      }

      const response = await fetch('http://127.0.0.1:5000/Menu/my-menus', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'tokenapp': token
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}`);
      }

      const data = await response.json();
      console.log('📡 DynamicSidebar: Datos recibidos del backend:', data);
      
      if (data.result) {
        const formattedMenus = buildMenuStructure(data.data);
        console.log('🏗️ DynamicSidebar: Menús formateados:', formattedMenus);
        setMenuItems(formattedMenus);
      } else {
        throw new Error(data.message || 'Error al cargar menús');
      }
    } catch (error) {
      console.error('❌ DynamicSidebar: Error fetching user menus:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // ✅ NUEVA FUNCIÓN: Cargar menús desde localStorage (para cambios de rol)
  const loadMenusFromStorage = () => {
    try {
      console.log('🔄 DynamicSidebar: Cargando menús desde localStorage...');
      
      const storedMenus = localStorage.getItem('userMenus');
      if (storedMenus) {
        const modules = JSON.parse(storedMenus);
        console.log('📦 DynamicSidebar: Menús desde localStorage:', modules);
        
        const formattedMenus = buildMenuStructure(modules);
        console.log('🏗️ DynamicSidebar: Menús formateados desde storage:', formattedMenus);
        setMenuItems(formattedMenus);
        
        return true; // Éxito
      }
      return false; // No hay menús en storage
    } catch (error) {
      console.error('❌ DynamicSidebar: Error cargando desde localStorage:', error);
      return false;
    }
  };

  // Construir estructura de menús compatible con el sidebar
  const buildMenuStructure = (modules) => {
    const menuStructure = [];

    if (!Array.isArray(modules)) {
      console.warn('⚠️ DynamicSidebar: modules no es un array:', modules);
      return menuStructure;
    }

    modules.forEach((module) => {
      // Agregar subheader del módulo
      menuStructure.push({
        navlabel: true,
        subheader: module.mod_name,
        id: `module_${module.mod_id}`
      });

      // ✅ CORRECCIÓN: Usar 'menu' en lugar de 'menus' (según los logs)
      const menuList = module.menu || module.menus || [];
      
      menuList.forEach((menu) => {
        const menuItem = {
          id: `menu_${menu.menu_id}`,
          title: menu.menu_name,
          icon: getIconComponent(menu.menu_icon_name),
          href: menu.menu_href
        };

        // ✅ CORRECCIÓN: Verificar si tiene submenús
        if (menu.submenu && menu.submenu.length > 0) {
          menuItem.children = menu.submenu.map((child) => ({
            id: `submenu_${child.menu_id}`,
            title: child.menu_name,
            icon: getIconComponent(child.menu_icon_name),
            href: child.menu_href
          }));
        }
        // También verificar 'children' por compatibilidad
        else if (menu.children && menu.children.length > 0) {
          menuItem.children = menu.children.map((child) => ({
            id: `submenu_${child.menu_id}`,
            title: child.menu_name,
            icon: getIconComponent(child.menu_icon_name),
            href: child.menu_href
          }));
        }

        menuStructure.push(menuItem);
      });
    });

    return menuStructure;
  };

  // Mapear nombres de iconos a componentes
  const getIconComponent = (iconName) => {
    const iconMap = {
      'aperture': IconAperture,
      'shield': IconShield,
      'user_circle': IconUserCircle,
      'users': IconUsers,
      'key': IconKey,
      'menu_2': IconMenu2,
      'stethoscope': IconStethoscope,
      'heartbeat': IconHeartbeat,
      'medical_cross': IconMedicalCross,
      'calendar': IconCalendar,
      'package': IconPackage,
      'percentage': IconPercentage,
      'cash': IconCash,
      'chart_bar': IconChartBar,
      'building': IconBuilding,
      'clipboard_list': IconClipboardList,
      'virus': IconVirus,
      'alert_triangle': IconAlertTriangle,
      'calendar_event': IconCalendarEvent,
      'discount_2': IconDiscount2,
      'credit_card': IconCreditCard,
      'report_medical': IconReportMedical
    };

    return iconMap[iconName] || IconMenu2;
  };

  // ✅ NUEVA FUNCIÓN: Manejar cambio de rol
  const handleRoleChange = (event) => {
    console.log('🎭 DynamicSidebar: Rol cambiado detectado:', event.detail);
    
    setLoading(true);
    
    // Intentar cargar desde localStorage primero
    const loadedFromStorage = loadMenusFromStorage();
    
    if (!loadedFromStorage) {
      // Fallback: recargar desde API
      console.log('🔄 DynamicSidebar: Fallback - recargando desde API...');
      fetchUserMenus();
    } else {
      setLoading(false);
    }
  };

  // ✅ EFECTO PRINCIPAL: Cargar menús iniciales
  useEffect(() => {
    console.log('🚀 DynamicSidebar: Componente iniciado');
    
    // Intentar cargar desde localStorage primero
    const loadedFromStorage = loadMenusFromStorage();
    
    if (!loadedFromStorage) {
      // Si no hay menús en storage, cargar desde API
      fetchUserMenus();
    } else {
      setLoading(false);
    }
  }, []);

  // ✅ NUEVO EFECTO: Escuchar cambios de rol
  useEffect(() => {
    console.log('👂 DynamicSidebar: Configurando listener de cambio de rol...');
    
    // Agregar listener para el evento roleChanged
    window.addEventListener('roleChanged', handleRoleChange);
    
    // Cleanup: remover listener al desmontar
    return () => {
      console.log('🧹 DynamicSidebar: Removiendo listener de cambio de rol...');
      window.removeEventListener('roleChanged', handleRoleChange);
    };
  }, []);

  // ✅ NUEVO EFECTO: Escuchar cambios en localStorage (adicional)
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'userMenus') {
        console.log('📦 DynamicSidebar: Cambio detectado en userMenus localStorage');
        loadMenusFromStorage();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
        <CircularProgress size={24} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 2 }}>
        <Alert severity="error">Error: {error}</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ px: 3 }}>
      <List sx={{ pt: 0 }} className="sidebarNav">
        {menuItems.map((item, index) => {
          // SubHeader
          if (item.subheader) {
            return <NavGroup item={item} hideMenu={hideMenu} key={item.subheader} />;
          } 
          // Menu con hijos
          else if (item.children) {
            return (
              <NavCollapse
                menu={item}
                pathDirect={pathDirect}
                hideMenu={hideMenu}
                pathWithoutLastPart={pathWithoutLastPart}
                level={1}
                key={item.id}
                onClick={() => dispatch(toggleMobileSidebar())}
              />
            );
          } 
          // Menu simple
          else {
            return (
              <NavItem
                item={item}
                key={item.id}
                pathDirect={pathDirect}
                hideMenu={hideMenu}
                onClick={() => dispatch(toggleMobileSidebar())}
              />
            );
          }
        })}
      </List>
    </Box>
  );
};

export default DynamicSidebar;