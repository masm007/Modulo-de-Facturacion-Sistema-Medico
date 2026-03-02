const PureBlack = (textColor = '#ffffff') => ({
  name: 'PURE_BLACK',
  palette: {
    primary: {
      main: '#292929',      // Menú y botones: gris oscuro más claro
      light: '#444444',
      dark: '#000000',
      contrastText: '#fff', // Siempre blanco para contraste
    },
    secondary: {
      main: '#323232',
      light: '#444444',
      dark: '#000000',
      contrastText: '#fff', // Siempre blanco para contraste
    },
    background: {
      default: '#000000',   // Fondo negro puro
      dark: '#000000',
      paper: '#181818',     // Cartas y menús: gris oscuro para contraste
    },
    text: {
      primary: textColor,    // Color de letras principal (personalizable)
      secondary: '#d1d1d1',  // Letras secundarias más claras
    },
    divider: '#222222',
  },
});

export default PureBlack;