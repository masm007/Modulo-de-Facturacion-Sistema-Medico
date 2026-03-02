import { Typography, Stack } from '@mui/material';
import * as dropdownData from './data';
import { Link } from 'react-router-dom';

const QuickLinks = () => {
  // Verificar que pageLinks existe antes de mapearlo
  const links = dropdownData.pageLinks || [];
  
  return (
    <>
      <Typography variant="h5">Enlaces Rápidos</Typography>
      <Stack spacing={2} mt={2}>
        {links.map((pagelink, index) => (
          <Link to={pagelink.href} key={index} className="hover-text-primary">
            <Typography
              variant="subtitle2"
              color="textPrimary"
              className="text-hover"
              fontWeight={600}
            >
              {pagelink.title}
            </Typography>
          </Link>
        ))}
      </Stack>
    </>
  );
};

export default QuickLinks;