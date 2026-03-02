import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { styled } from '@mui/material';
// Importa el PNG
import logoCeragen from 'src/assets/images/logos/LogoCeragen.png';

const Logo = () => {
  const customizer = useSelector((state) => state.customizer);
  const LinkStyled = styled(Link)(() => ({
    height: customizer.TopbarHeight,
    width: customizer.isCollapse ? '40px' : '180px',
    overflow: 'hidden',
    display: 'block',
  }));

  return (
    <LinkStyled to="/" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <img
        src={logoCeragen}
        alt="Logo Ceragen"
        style={{ height: 70, width: 'auto', maxWidth: '100%', display: 'block' }}
      />
    </LinkStyled>
  );
};

export default Logo;