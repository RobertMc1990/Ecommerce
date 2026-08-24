import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink, useLocation, useParams } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { loadOrder, selectOrders } from '../store/ordersSlice';
import { formatDateTime, formatMoney } from '../utils/format';

const STATUS_COLORS = {
  COMPLETE: 'success',
  PENDING: 'warning',
  CANCELLED: 'default'
};

const OrderDetailsPage = () => {
  const { orderId } = useParams();
  const dispatch = useDispatch();
  const location = useLocation();

  const { selected: order, selectedStatus, selectedError } = useSelector(selectOrders);
  const justPlaced = location.state?.justPlaced;

  useEffect(() => {
    dispatch(loadOrder(orderId));
  }, [dispatch, orderId]);

  if (selectedStatus === 'loading' || selectedStatus === 'idle') {
    return (
      <Box>
        <Skeleton width={220} height={48} sx={{ mb: 3 }} />
        <Skeleton variant="rounded" height={220} />
      </Box>
    );
  }

  if (selectedError) {
    return (
      <Box>
        <Alert severity="error" sx={{ mb: 2 }}>
          {selectedError}
        </Alert>
        <Button component={RouterLink} to="/orders">
          Back to order history
        </Button>
      </Box>
    );
  }

  if (!order) {
    return null;
  }

  return (
    <Box>
      {justPlaced && (
        <Alert severity="success" sx={{ mb: 3 }}>
          <AlertTitle>Thank you for your order</AlertTitle>
          Your order is confirmed and now appears in your order history.
        </Alert>
      )}

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 2,
          flexDirection: { xs: 'column', sm: 'row' },
          mb: 3
        }}
      >
        <Box>
          <Typography variant="h1" gutterBottom>
            Order #{order.id}
          </Typography>
          <Typography color="text.secondary">Placed {formatDateTime(order.created)}</Typography>
        </Box>
        <Chip label={order.status} color={STATUS_COLORS[order.status] || 'default'} variant="outlined" />
      </Box>

      <Paper variant="outlined" sx={{ p: 3 }}>
        <Typography variant="h3" gutterBottom>
          Items
        </Typography>

        <Stack spacing={2} sx={{ my: 2 }} divider={<Divider flexItem />}>
          {order.items?.map((item) => (
            <Box key={item.id} sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Box
                component="img"
                src={item.image}
                alt={item.name}
                sx={{
                  width: 72,
                  height: 72,
                  objectFit: 'cover',
                  borderRadius: 2,
                  backgroundColor: '#e4e7eb',
                  flexShrink: 0
                }}
              />
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography
                  component={RouterLink}
                  to={`/products/${item.productId}`}
                  variant="h3"
                  sx={{ fontSize: '1rem', textDecoration: 'none', display: 'block' }}
                >
                  {item.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {item.qty} x {formatMoney(item.price)}
                </Typography>
              </Box>
              <Typography fontWeight={700}>{formatMoney(item.price * item.qty)}</Typography>
            </Box>
          ))}
        </Stack>

        <Divider sx={{ my: 2 }} />

        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="h3">Total</Typography>
          <Typography variant="h3">{formatMoney(order.total)}</Typography>
        </Box>
      </Paper>

      <Button component={RouterLink} to="/orders" sx={{ mt: 3 }}>
        Back to order history
      </Button>
    </Box>
  );
};

export default OrderDetailsPage;
