import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Avatar from '@mui/material/Avatar';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';

import { logoutUser, selectAuth } from '../store/authSlice';
import { selectCartCount } from '../store/cartSlice';

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user, submitting } = useSelector(selectAuth);
  const cartCount = useSelector(selectCartCount);

  const [menuAnchor, setMenuAnchor] = useState(null);

  const closeMenu = () => setMenuAnchor(null);

  const handleLogout = async () => {
    closeMenu();

    const result = await dispatch(logoutUser());

    // Leaving a signed-in-only page after logout would just bounce to /login, so
    // the shop is a friendlier destination.
    if (result.meta.requestStatus === 'fulfilled') {
      navigate('/');
    }
  };

  const initials = [user?.firstName?.[0], user?.lastName?.[0]]
    .filter(Boolean)
    .join('')
    .toUpperCase();

  return (
    <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: '1px solid #e4e7eb' }}>
      <Container maxWidth="lg" disableGutters>
        <Toolbar sx={{ gap: 1 }}>
          <Typography
            component={RouterLink}
            to="/"
            variant="h6"
            sx={{ fontWeight: 700, textDecoration: 'none', flexGrow: 1, letterSpacing: '-0.01em' }}
          >
            Bean &amp; Barrel
          </Typography>

          <Button component={RouterLink} to="/" color="inherit">
            Shop
          </Button>

          {isAuthenticated && (
            <Button component={RouterLink} to="/orders" color="inherit" startIcon={<ReceiptLongIcon />}>
              Orders
            </Button>
          )}

          <Tooltip title="Your cart">
            <IconButton component={RouterLink} to="/cart" color="inherit" aria-label="View your cart">
              <Badge badgeContent={cartCount} color="secondary">
                <ShoppingCartIcon />
              </Badge>
            </IconButton>
          </Tooltip>

          {!isAuthenticated ? (
            <Box sx={{ display: 'flex', gap: 1, ml: 1 }}>
              <Button component={RouterLink} to="/login" color="inherit">
                Log in
              </Button>
              <Button component={RouterLink} to="/register" variant="contained">
                Sign up
              </Button>
            </Box>
          ) : (
            <>
              <Tooltip title="Account">
                <IconButton
                  onClick={(event) => setMenuAnchor(event.currentTarget)}
                  size="small"
                  sx={{ ml: 1 }}
                  aria-label="Open the account menu"
                >
                  <Avatar sx={{ width: 34, height: 34, bgcolor: 'secondary.main', fontSize: 14 }}>
                    {initials || <PersonIcon fontSize="small" />}
                  </Avatar>
                </IconButton>
              </Tooltip>
              <Menu
                anchorEl={menuAnchor}
                open={Boolean(menuAnchor)}
                onClose={closeMenu}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              >
                <Box sx={{ px: 2, py: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Signed in as
                  </Typography>
                  <Typography variant="body2" fontWeight={600} noWrap>
                    {user?.email || user?.firstName || 'your account'}
                  </Typography>
                </Box>
                <Divider />
                <MenuItem component={RouterLink} to="/account" onClick={closeMenu}>
                  <ListItemIcon>
                    <PersonIcon fontSize="small" />
                  </ListItemIcon>
                  Account
                </MenuItem>
                <MenuItem component={RouterLink} to="/orders" onClick={closeMenu}>
                  <ListItemIcon>
                    <ReceiptLongIcon fontSize="small" />
                  </ListItemIcon>
                  Order history
                </MenuItem>
                <Divider />
                <MenuItem onClick={handleLogout} disabled={submitting}>
                  <ListItemIcon>
                    <LogoutIcon fontSize="small" />
                  </ListItemIcon>
                  {submitting ? 'Signing out...' : 'Log out'}
                </MenuItem>
              </Menu>
            </>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Header;
