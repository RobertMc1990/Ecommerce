import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';

import { formatMoney } from '../utils/format';

/**
 * Catalog tile: image, name, truncated description and price, linking through to
 * the product's own page.
 */
const ProductCard = ({ product }) => (
  <Card sx={{ height: '100%' }}>
    <CardActionArea
      component={RouterLink}
      to={`/products/${product.id}`}
      sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
    >
      <CardMedia
        component="img"
        height={200}
        image={product.image}
        alt={product.name}
        sx={{ objectFit: 'cover', backgroundColor: '#e4e7eb' }}
      />
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="h3" sx={{ fontSize: '1.05rem', mb: 0.5 }}>
          {product.name}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mb: 1.5,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}
        >
          {product.description}
        </Typography>
        <Typography variant="subtitle1" fontWeight={700}>
          {formatMoney(product.price)}
        </Typography>
      </CardContent>
    </CardActionArea>
  </Card>
);

export default ProductCard;
