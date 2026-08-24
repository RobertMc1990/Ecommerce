import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import InputAdornment from '@mui/material/InputAdornment';
import Skeleton from '@mui/material/Skeleton';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import SearchIcon from '@mui/icons-material/Search';

import ProductCard from '../components/ProductCard';
import { loadProducts, selectProducts } from '../store/productsSlice';

const SEARCH_DEBOUNCE_MS = 300;

const ProductsPage = () => {
  const dispatch = useDispatch();
  const { items, status, error } = useSelector(selectProducts);
  const [search, setSearch] = useState('');

  useEffect(() => {
    // Waiting out a short pause keeps the API from being hit on every keystroke.
    const timer = setTimeout(() => {
      dispatch(loadProducts(search ? { search } : {}));
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [dispatch, search]);

  const isLoading = status === 'loading' || status === 'idle';

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h1" gutterBottom>
          Coffee gear, chosen carefully
        </Typography>
        <Typography color="text.secondary" sx={{ maxWidth: 620 }}>
          A short catalog of brewing equipment and beans. Pick something out, add it
          to your cart and check out.
        </Typography>
      </Box>

      <TextField
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search products"
        fullWidth
        sx={{ mb: 3, maxWidth: 420, backgroundColor: '#fff' }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" />
            </InputAdornment>
          )
        }}
      />

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {isLoading ? (
        <Grid container spacing={3}>
          {Array.from({ length: 8 }).map((_, index) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
              <Skeleton variant="rounded" height={200} sx={{ mb: 1 }} />
              <Skeleton width="70%" />
              <Skeleton width="40%" />
            </Grid>
          ))}
        </Grid>
      ) : items.length === 0 ? (
        <Typography color="text.secondary">
          {search ? `Nothing matched "${search}".` : 'No products are available yet.'}
        </Typography>
      ) : (
        <Grid container spacing={3}>
          {items.map((product) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={product.id}>
              <ProductCard product={product} />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default ProductsPage;
