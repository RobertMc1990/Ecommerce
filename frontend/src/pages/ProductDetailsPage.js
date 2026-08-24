import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink, useLocation, useNavigate, useParams } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Snackbar from '@mui/material/Snackbar';
import Typography from '@mui/material/Typography';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';

import QuantityStepper from '../components/QuantityStepper';
import { selectIsAuthenticated } from '../store/authSlice';
import { addItemToCart, selectCart } from '../store/cartSlice';
import { clearSelectedProduct, loadProduct, selectProducts } from '../store/productsSlice';
import { formatMoney } from '../utils/format';

const ProductDetailsPage = () => {
  const { productId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { selected: product, selectedStatus, selectedError } = useSelector(selectProducts);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const { pending, error: cartError } = useSelector(selectCart);

  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    dispatch(loadProduct(productId));

    return () => dispatch(clearSelectedProduct());
  }, [dispatch, productId]);

  const handleAddToCart = async () => {
    // Adding to a cart is an account-level action, so an anonymous visitor is sent
    // to log in first and returned here afterwards.
    if (!isAuthenticated) {
      navigate('/login', {
        state: { from: location.pathname, reason: 'Log in to add items to your cart.' }
      });
      return;
    }

    const result = await dispatch(addItemToCart({ productId: Number(productId), qty }));

    if (result.meta.requestStatus === 'fulfilled') {
      setAdded(true);
    }
  };

  if (selectedStatus === 'loading' || selectedStatus === 'idle') {
    return (
      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Skeleton variant="rounded" height={380} />
        </Grid>
        <Grid item xs={12} md={6}>
          <Skeleton width="60%" height={44} />
          <Skeleton width="30%" height={32} sx={{ mb: 2 }} />
          <Skeleton />
          <Skeleton />
          <Skeleton width="80%" />
        </Grid>
      </Grid>
    );
  }

  if (selectedError) {
    return (
      <Box>
        <Alert severity="error" sx={{ mb: 2 }}>
          {selectedError}
        </Alert>
        <Button component={RouterLink} to="/">
          Back to the shop
        </Button>
      </Box>
    );
  }

  if (!product) {
    return null;
  }

  return (
    <Box>
      <Breadcrumbs sx={{ mb: 3 }}>
        <Link component={RouterLink} to="/" underline="hover" color="inherit">
          Shop
        </Link>
        <Typography color="text.primary">{product.name}</Typography>
      </Breadcrumbs>

      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Paper
            variant="outlined"
            sx={{ overflow: 'hidden', backgroundColor: '#e4e7eb', border: '1px solid #e4e7eb' }}
          >
            <Box
              component="img"
              src={product.image}
              alt={product.name}
              sx={{ width: '100%', height: { xs: 260, md: 420 }, objectFit: 'cover', display: 'block' }}
            />
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="h1" gutterBottom>
            {product.name}
          </Typography>
          <Typography variant="h2" color="secondary.main" sx={{ mb: 2 }}>
            {formatMoney(product.price)}
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 4, lineHeight: 1.7 }}>
            {product.description}
          </Typography>

          {cartError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {cartError}
            </Alert>
          )}

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            <QuantityStepper value={qty} onChange={setQty} disabled={pending} />
            <Button
              variant="contained"
              size="large"
              startIcon={<ShoppingCartIcon />}
              onClick={handleAddToCart}
              disabled={pending}
            >
              {pending ? 'Adding...' : 'Add to cart'}
            </Button>
          </Box>

          {!isAuthenticated && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              You will be asked to log in before the item is added.
            </Typography>
          )}
        </Grid>
      </Grid>

      <Snackbar
        open={added}
        autoHideDuration={4000}
        onClose={() => setAdded(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity="success"
          onClose={() => setAdded(false)}
          action={
            <Button color="inherit" size="small" component={RouterLink} to="/cart">
              View cart
            </Button>
          }
        >
          Added to your cart.
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ProductDetailsPage;
