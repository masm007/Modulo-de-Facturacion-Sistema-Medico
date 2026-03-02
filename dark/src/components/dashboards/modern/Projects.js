import React, { useEffect, useState } from 'react';
import Chart from 'react-apexcharts';
import { useTheme } from '@mui/material/styles';
import { Stack, Typography, Avatar, CircularProgress } from '@mui/material';
import { IconArrowUpLeft } from '@tabler/icons';

import DashboardCard from '../../shared/DashboardCard';

const Products = () => {
  const theme = useTheme();
  const primary = theme.palette.primary.main;
  const successlight = theme.palette.success.light;

  const [count, setCount] = useState(null);
  const [loading, setLoading] = useState(true);

  // Función para obtener el conteo real
  const getCount = (data) =>
    Array.isArray(data?.data)
      ? data.data.length
      : Array.isArray(data?.data?.data)
      ? data.data.data.length
      : 0;

  useEffect(() => {
    const fetchCount = async () => {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        tokenapp: token,
      };

      try {
        const response = await fetch('http://127.0.0.1:5000/admin/products/list', { headers });
        const data = await response.json();
        const total = getCount(data);
        setCount(total);
      } catch (error) {
        console.error('Error fetching products count:', error);
        setCount(0);
      } finally {
        setLoading(false);
      }
    };

    fetchCount();
  }, []);

  const optionscolumnchart = {
    chart: {
      type: 'bar',
      fontFamily: "'Plus Jakarta Sans', sans-serif;",
      foreColor: '#adb0bb',
      toolbar: { show: false },
      height: 80,
      resize: true,
      sparkline: { enabled: true },
    },
    colors: [primary],
    grid: { show: false },
    plotOptions: {
      bar: {
        horizontal: false,
        startingShape: 'flat',
        endingShape: 'flat',
        columnWidth: '60%',
        borderRadius: 3,
      },
    },
    dataLabels: { enabled: false },
    stroke: {
      show: true,
      width: 2.5,
      colors: ['rgba(0,0,0,0.01)'],
    },
    xaxis: {
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { show: false },
    },
    yaxis: { labels: { show: false } },
    fill: { opacity: 1 },
    tooltip: {
      theme: theme.palette.mode === 'dark' ? 'dark' : 'light',
      x: { show: false },
    },
  };

  const seriescolumnchart = [
    {
      name: '',
      data: [4, 10, 9, 7, 9, 10, 11, 8, 10],
    },
  ];

  return (
    <DashboardCard>
      <>
        <Typography variant="subtitle2" color="textSecondary">
          Productos
        </Typography>
        <Typography variant="h4">
          {loading ? <CircularProgress size={24} /> : count?.toLocaleString() ?? 0}
        </Typography>
        <Stack direction="row" spacing={1} my={1} alignItems="center">
          <Avatar sx={{ bgcolor: successlight, width: 24, height: 24 }}>
            <IconArrowUpLeft width={18} color="#39B69A" />
          </Avatar>
          <Typography variant="subtitle2" fontWeight="600">
            +9%
          </Typography>
        </Stack>
        <Chart options={optionscolumnchart} series={seriescolumnchart} type="bar" height="80px" />
      </>
    </DashboardCard>
  );
};

export default Products;
