import React from 'react';
import Chart from 'react-apexcharts';
import { useTheme } from '@mui/material/styles';
import { Stack, Typography, Box } from '@mui/material';
import DashboardCard from '../../shared/DashboardCard';

const WeeklyStats = () => {
  const theme = useTheme();
  const primary = theme.palette.primary.main;

  const optionscolumnchart = {
    chart: {
      type: 'area',
      fontFamily: "'Plus Jakarta Sans', sans-serif;",
      foreColor: '#adb0bb',
      toolbar: { show: false },
      height: 130,
      sparkline: { enabled: true },
      group: 'sparklines',
    },
    stroke: {
      curve: 'smooth',
      width: 2,
    },
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 0,
        inverseColors: false,
        opacityFrom: 0.45,
        opacityTo: 0,
        stops: [20, 180],
      },
    },
    markers: { size: 0 },
    tooltip: {
      theme: theme.palette.mode === 'dark' ? 'dark' : 'light',
      x: { show: false },
    },
  };

  const seriescolumnchart = [
    {
      name: 'Ventas',
      color: primary,
      data: [5, 15, 5, 10, 5],
    },
  ];

  return (
    <DashboardCard title="Estadísticas semanales" subtitle="Ventas promedio">
      <>
        <Stack mt={3} mb={3}>
          <Chart
            options={optionscolumnchart}
            series={seriescolumnchart}
            type="area"
            height="130px"
          />
        </Stack>

        <Stack spacing={1}>
          <Typography variant="body1">
            <strong>Ventas Más Altas:</strong> Jhoel LP
          </Typography>
          <Typography variant="body1">
            <strong>Mejor Vendedor:</strong> Jhoel LP
          </Typography>
          <Typography variant="body1">
            <strong>Mejor Pagado:</strong> Jhoel LP
          </Typography>
        </Stack>

        <Box mt={4} textAlign="right">
          <Typography variant="caption" color="textSecondary" sx={{ fontStyle: 'italic' }}>
            
          </Typography>
        </Box>
      </>
    </DashboardCard>
  );
};

export default WeeklyStats;
