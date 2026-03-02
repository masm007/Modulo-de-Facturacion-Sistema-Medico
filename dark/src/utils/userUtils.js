// userUtils.js - Utilidades centralizadas para manejo de usuario

/**
 * 🔧 Función centralizada para obtener información del usuario logueado
 * @returns {Object} Información del usuario o valores por defecto
 */
export const getCurrentUserInfo = () => {
  try {
    // 🔧 Obtener datos del localStorage (como se guardan en el login)
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    console.log('🔍 [UserUtils] Token encontrado:', !!token);
    console.log('🔍 [UserUtils] User data encontrado:', !!userData);
    
    if (token && userData) {
      const user = JSON.parse(userData);
      console.log('🔍 [UserUtils] Datos del usuario parseados:', user);
      
      // 🔧 Mapear los campos según la estructura real del backend
      // Los campos pueden venir en diferentes formatos dependiendo del endpoint
      const fullName = extractName(user);
      const email = extractEmail(user);
      const role = extractRole(user);
      const userId = extractUserId(user);
      
      const userInfo = {
        id: userId,
        name: fullName,
        role: role,
        email: email,
        initials: getInitials(fullName),
        isAuthenticated: true,
        rawData: user // Datos originales por si se necesitan
      };
      
      console.log('✅ [UserUtils] Información del usuario procesada:', userInfo);
      return userInfo;
    } else {
      console.log('⚠️ [UserUtils] No se encontraron datos del usuario');
      return getDefaultUserInfo();
    }
  } catch (error) {
    console.error('❌ [UserUtils] Error al obtener información del usuario:', error);
    return getDefaultUserInfo();
  }
};

/**
 * 🔧 Extraer nombre completo de diferentes formatos posibles
 */
const extractName = (user) => {
  // Intentar diferentes combinaciones de campos
  if (user.per_names && user.per_surnames) {
    return `${user.per_names} ${user.per_surnames}`.trim();
  }
  
  if (user.person_names && user.person_surnames) {
    return `${user.person_names} ${user.person_surnames}`.trim();
  }
  
  return user.name || user.nombres || user.fullName || user.full_name || 'Usuario CERAGEN';
};

/**
 * 🔧 Extraer email de diferentes formatos posibles
 */
const extractEmail = (user) => {
  return user.per_mail || user.person_mail || user.email || user.mail || user.correo || 'usuario@ceragen.com';
};

/**
 * 🔧 Extraer rol de diferentes formatos posibles
 */
const extractRole = (user) => {
  return user.rol_name || user.role_name || user.role || user.rol || user.position || user.cargo || 'Operador';
};

/**
 * 🔧 Extraer ID de usuario de diferentes formatos posibles
 */
const extractUserId = (user) => {
  return user.user_id || user.id || user.per_id || user.person_id || null;
};

/**
 * 🔧 Obtener iniciales del nombre
 */
const getInitials = (name) => {
  if (!name) return 'UC';
  
  return name
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .substring(0, 2)
    .toUpperCase();
};

/**
 * 🔧 Información por defecto cuando no hay usuario logueado
 */
const getDefaultUserInfo = () => ({
  id: null,
  name: 'Usuario CERAGEN',
  role: 'Operador',
  email: 'usuario@ceragen.com',
  initials: 'UC',
  isAuthenticated: false,
  rawData: null
});

/**
 * 🔧 Verificar si el usuario está autenticado
 */
export const isUserAuthenticated = () => {
  const token = localStorage.getItem('token');
  const userData = localStorage.getItem('user');
  return !!(token && userData);
};

/**
 * 🔧 Obtener solo el token de autenticación
 */
export const getAuthToken = () => {
  return localStorage.getItem('token');
};

/**
 * 🔧 Limpiar datos de usuario (logout)
 */
export const clearUserData = () => {
  try {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    console.log('✅ [UserUtils] Datos de usuario limpiados');
    return true;
  } catch (error) {
    console.error('❌ [UserUtils] Error al limpiar datos:', error);
    return false;
  }
};

/**
 * 🔧 Hook personalizado para obtener información del usuario con reactividad
 */
export const useCurrentUser = () => {
  const [userInfo, setUserInfo] = React.useState(getCurrentUserInfo());
  
  React.useEffect(() => {
    // Función para actualizar la información del usuario
    const updateUserInfo = () => {
      setUserInfo(getCurrentUserInfo());
    };
    
    // Actualizar al montar el componente
    updateUserInfo();
    
    // Escuchar cambios en localStorage
    window.addEventListener('storage', updateUserInfo);
    
    // Cleanup
    return () => {
      window.removeEventListener('storage', updateUserInfo);
    };
  }, []);
  
  return userInfo;
};

/**
 * 🔧 Formatear nombre para mostrar solo el primer nombre y primer apellido
 */
export const formatDisplayName = (fullName) => {
  if (!fullName) return 'Usuario';
  
  const parts = fullName.trim().split(' ');
  if (parts.length >= 2) {
    return `${parts[0]} ${parts[1]}`;
  }
  return parts[0];
};

/**
 * 🔧 Obtener headers para peticiones autenticadas
 */
export const getAuthHeaders = () => {
  const token = getAuthToken();
  
  if (!token) {
    console.error('❌ [UserUtils] No hay token de autenticación');
    return null;
  }
  
  return {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'tokenapp': token // El backend espera este header
  };
};

/**
 * 🔧 Verificar si el token está expirado (si el backend lo maneja)
 */
export const isTokenExpired = () => {
  // Esta función se puede implementar si el backend envía información de expiración
  // Por ahora, simplemente verificamos si existe
  return !getAuthToken();
};

// Exportar como default para facilitar imports
export default {
  getCurrentUserInfo,
  isUserAuthenticated,
  getAuthToken,
  clearUserData,
  useCurrentUser,
  formatDisplayName,
  getAuthHeaders,
  isTokenExpired
};