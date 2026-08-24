import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { loadOrders, selectOrders } from '../store/ordersSlice';
import { formatDateTime, formatMoney } from '../utils/format';

const STATUS_COLORS = {
  COMPLETE: 'success',
  PENDING: 'warning',
  CANCELLED: 'default'
};

const OrdersPage = () => {
  const dispatch = useDispatch();
  const { items, status, error } = useSelector(selectOrders);

  useEffect(() => {
    dispatch(loadOrders());
  }, [dispatch]);

  if (status === 'loading' || status === 'idle') {
    return (
      <Box>
        <Skeleton width={260} height={48} sx={{ mb: 3 }} />
        <Skeleton variant="rounded" height={96} sx={{ mb: 2 }} />
        <Skeleton variant="rounded" height={96} />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h1" gutterBottom>
        Order history
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {items.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 5, textAlign: 'center' }}>
          <Typography variant="h3" gutterBottom>
            No orders yet
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Once you complete a purchase it will show up here.
          </Typography>
          <Button component={RouterLink} to="/" variant="contained">
            Start shopping
          </Button>
        </Paper>
      ) : (
        <Stack spacing={2}>
          {items.map((order) => (
            <Paper
              key={order.id}
              variant="outlined"
              sx={{
                p: 2.5,
                display: 'flex',
                alignItems: { xs: 'flex-start', sm: 'center' },
                justifyContent: 'space-between',
                gap: 2,
                flexDirection: { xs: 'column', sm: 'row' }
              }}
            >
              <Box>
                <Typography variant="h3" sx={{ fontSize: '1.05rem', mb: 0.5 }}>
                  Order #{order.id}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Placed {formatDateTime(order.created)}
                  {typeof order.itemCount === 'number' &&
                    ` · ${order.itemCount} item${order.itemCount === 1 ? '' : 's'}`}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Chip
                  label={order.status}
                  color={STATUS_COLORS[order.status] || 'default'}
                  size="small"
                  variant="outlined"
                />
                <Typography fontWeight={700}>{formatMoney(order.total)}</Typography>
                <Button component={RouterLink} to={`/orders/${order.id}`} variant="outlined" size="small">
                  View details
                </Button>
              </Box>
            </Paper>
          ))}
        </Stack>
      )}
    </Box>
  );
};

export default OrdersPage;
