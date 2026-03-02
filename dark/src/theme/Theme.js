import _ from 'lodash';
import { createTheme } from '@mui/material/styles';
import { useSelector } from 'react-redux';
import { useEffect } from 'react';
import components from './Components';
import typography from './Typography';
import { shadows, darkshadows } from './Shadows';
import { DarkThemeColors } from './DarkThemeColors';
import { LightThemeColors } from './LightThemeColors';
import * as locales from '@mui/material/locale';
import { baseDarkTheme, baselightTheme } from './DefaultColors';
import PureBlack from './PureBlack';

// BuildTheme ahora recibe todo como argumentos
export const BuildTheme = ({
  direction,
  theme,
  textColor,
  activeMode,
  borderRadius,
  isLanguage,
}) => {
  const themeOptions = LightThemeColors.find((t) => t.name === theme);
  const darkthemeOptions = DarkThemeColors.find((t) => t.name === theme);
  const defaultTheme = activeMode === 'dark' ? baseDarkTheme : baselightTheme;
  const defaultShadow = activeMode === 'dark' ? darkshadows : shadows;
  let themeSelect = activeMode === 'dark' ? darkthemeOptions : themeOptions;

  if (theme === 'PURE_BLACK') {
    themeSelect = PureBlack(textColor || '#ffffff');
  }

  const baseMode = {
    palette: {
      mode: activeMode,
    },
    shape: {
      borderRadius: borderRadius,
    },
    shadows: defaultShadow,
    typography: typography,
  };
  const muiTheme = createTheme(
    _.merge({}, baseMode, defaultTheme, locales[isLanguage], themeSelect, {
      direction: direction,
    }),
  );
  muiTheme.components = components(muiTheme);
  return muiTheme;
};

const ThemeSettings = () => {
  const activDir = useSelector((state) => state.customizer.activeDir);
  const activeTheme = useSelector((state) => state.customizer.activeTheme);
  const textColor = useSelector((state) => state.customizer.textColor);
  const activeMode = useSelector((state) => state.customizer.activeMode);
  const borderRadius = useSelector((state) => state.customizer.borderRadius);
  const isLanguage = useSelector((state) => state.customizer.isLanguage);

  const theme = BuildTheme({
    direction: activDir,
    theme: activeTheme,
    textColor: textColor,
    activeMode: activeMode,
    borderRadius: borderRadius,
    isLanguage: isLanguage,
  });

  useEffect(() => {
    document.dir = activDir;
  }, [activDir]);

  return theme;
};

export { ThemeSettings };