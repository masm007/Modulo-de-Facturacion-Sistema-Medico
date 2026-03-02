import React from 'react';
import { Stack, Typography, Avatar, Box } from '@mui/material';

import DashboardCard from '../../shared/DashboardCard';

const developers = [
  { letter: 'M', name: 'Moran Vera Mickaell' },
  { letter: 'G', name: 'Troya Garzón Geancarlos' },
  { letter: 'J', name: 'León Bryan Jhoel' },
  { letter: 'S', name: 'Salazar Mejía Marco Antonio' },
];

const Social = () => {
  return (
    <DashboardCard>
      <>
        <Typography variant="h5" mb={1}>
          🥵 Desarrolladores CERAGEN:
        </Typography>

        <Stack spacing={2}>
          {developers.map((dev, index) => (
            <Stack key={index} direction="row" spacing={2} alignItems="center">
              <Avatar
                sx={{
                  bgcolor: 'primary.main',
                  width: 40,
                  height: 40,
                  fontWeight: 'bold',
                  fontSize: '1.2rem',
                }}
              >
                {dev.letter}
              </Avatar>
              <Typography variant="body1">{dev.name}</Typography>
            </Stack>
          ))}
        </Stack>
      </>
    </DashboardCard>
  );
};

export default Social;
