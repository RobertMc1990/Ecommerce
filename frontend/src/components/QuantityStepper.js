import React from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';

/**
 * Small +/- control for quantities. The minimum is 1 because removing a line is a
 * separate, explicit action.
 */
const QuantityStepper = ({ value, onChange, disabled = false, min = 1, max = 99 }) => (
  <Box sx={{ display: 'inline-flex', alignItems: 'center', border: '1px solid #cbd2d9', borderRadius: 2 }}>
    <IconButton
      size="small"
      onClick={() => onChange(value - 1)}
      disabled={disabled || value <= min}
      aria-label="Decrease quantity"
    >
      <RemoveIcon fontSize="small" />
    </IconButton>
    <Typography component="span" sx={{ minWidth: 32, textAlign: 'center', fontWeight: 600 }}>
      {value}
    </Typography>
    <IconButton
      size="small"
      onClick={() => onChange(value + 1)}
      disabled={disabled || value >= max}
      aria-label="Increase quantity"
    >
      <AddIcon fontSize="small" />
    </IconButton>
  </Box>
);

export default QuantityStepper;
