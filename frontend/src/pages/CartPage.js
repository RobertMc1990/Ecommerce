import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';

import QuantityStepper from '../components/QuantityStepper';
import {
  loadCart,
  removeItemFromCart,
  selectCart,
  updateCartItemQty
} from '../store/cartSlice';
import { formatMoney } from '../utils/format';

const CartPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, total, status, pending, error } = useSelector(selectCart);

  useEffect(() => {
    // Refetch on mount so the cart is accurate even if it changed in another tab.
    dispatch(loadCart());
  }, [dispatch]);

  if (status === 'loading' && items.length === 0) {
    return (
      <Box>
        <Skeleton width={220} height={48} sx={{ mb: 3 }} />
        <Skeleton variant="rounded" height={120} sx={{ mb: 2 }} />
        <Skeleton variant="rounded" height={120} />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h1" gutterBottom>
        Your cart
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {items.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 5, textAlign: 'center' }}>
          <Typography variant="h3" gutterBottom>
            Your cart is empty
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Browse the shop and add something you like.
          </Typography>
          <Button component={RouterLink} to="/" variant="contained">
            Go to the shop
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Stack spacing={2}>
              {items.map((item) => (
                <Paper key={item.cartItemId} variant="outlined" sx={{ p: 2 }}>
                  <Box sx={{ display: 'flex', gap: 2, alignItems: { xs: 'flex-start', sm: 'center' } }}>
                    <Box
                      component={RouterLink}
                      to={`/products/${item.productId}`}
                      sx={{ flexShrink: 0 }}
                    >
                      <Box
                        component="img"
                        src={item.image}
                        alt={item.name}
                        sx={{
                          width: 96,
                          height: 96,
                          objectFit: 'cover',
                          borderRadius: 2,
                          backgroundColor: '#e4e7eb',
                          display: 'block'
                        }}
                      />
                    </Box>

                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Typography
                        component={RouterLink}
                        to={`/products/${item.productId}`}
                        variant="h3"
                        sx={{ fontSize: '1.05rem', textDecoration: 'none', display: 'block' }}
                      >
                        {item.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        {formatMoney(item.price)} each
                      </Typography>
                      <QuantityStepper
                        value={item.qty}
                        onChange={(qty) =>
                          dispatch(updateCartItemQty({ cartItemId: item.cartItemId, qty }))
                        }
                        disabled={pending}
                      />
                    </Box>

                    <Box sx={{ textAlign: 'right' }}>
                      <Typography fontWeight={700} sx={{ mb: 1 }}>
                        {formatMoney(item.price * item.qty)}
                      </Typography>
                      <Tooltip title="Remove from cart">
                        <IconButton
                          onClick={() => dispatch(removeItemFromCart(item.cartItemId))}
                          disabled={pending}
                          aria-label={`Remove ${item.name} from your cart`}
                        >
                          <DeleteOutlineIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                </Paper>
              ))}
            </Stack>
          </Grid>

          <Grid item xs={12} md={4}>
            <Paper variant="outlined" sx={{ p: 3, position: { md: 'sticky' }, top: 88 }}>
              <Typography variant="h3" gutterBottom>
                Summary
              </Typography>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography color="text.secondary">Items</Typography>
                <Typography>{items.reduce((count, item) => count + item.qty, 0)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography color="text.secondary">Shipping</Typography>
                <Typography>Free</Typography>
              </Box>

              <Divider sx={{ mb: 2 }} />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h3">Total</Typography>
                <Typography variant="h3">{formatMoney(total)}</Typography>
              </Box>

              <Button
                variant="contained"
                size="large"
                fullWidth
                disabled={pending}
                onClick={() => navigate('/checkout')}
              >
                Proceed to checkout
              </Button>
            </Paper>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default CartPage;
