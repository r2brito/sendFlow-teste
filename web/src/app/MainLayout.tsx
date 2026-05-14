import MenuIcon from '@mui/icons-material/Menu'
import LogoutIcon from '@mui/icons-material/Logout'
import {
  AppBar,
  Box,
  Divider,
  Drawer,
  FormControl,
  IconButton,
  InputLabel,
  List,
  ListItemButton,
  ListItemText,
  MenuItem,
  Select,
  Toolbar,
  Typography,
} from '@mui/material'
import { signOut } from 'firebase/auth'
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { getFirebaseAuth } from '../firebase/config'
import { useAuthUser } from '../features/auth/useAuthUser'
import { useActiveConnection } from '../features/connections/useActiveConnection'
import { useConnectionsList } from '../features/connections/useConnectionsList'
import type { Connection } from '../types/models'

const drawerWidth = 240

export const MainLayout = () => {
  const { user } = useAuthUser()
  const navigate = useNavigate()
  const { connectionId, setConnectionId } = useActiveConnection()
  const { items: connections } = useConnectionsList(user?.uid ?? null)
  const [mobileOpen, setMobileOpen] = useState(false)

  const onLogout = async () => {
    await signOut(getFirebaseAuth())
    setConnectionId(null)
    navigate('/login', { replace: true })
  }

  const drawer = (
    <Box onClick={() => setMobileOpen(false)}>
      <Toolbar>
        <Typography variant="h6" noWrap>
          Broadcast
        </Typography>
      </Toolbar>
      <Divider />
      <List>
        <ListItemButton
          component={NavLink}
          to="/connections"
          sx={{ '&.active': { bgcolor: 'action.selected' } }}
        >
          <ListItemText primary="Conexões" />
        </ListItemButton>
        <ListItemButton component={NavLink} to="/contacts" sx={{ '&.active': { bgcolor: 'action.selected' } }}>
          <ListItemText primary="Contatos" />
        </ListItemButton>
        <ListItemButton component={NavLink} to="/messages" sx={{ '&.active': { bgcolor: 'action.selected' } }}>
          <ListItemText primary="Mensagens" />
        </ListItemButton>
      </List>
    </Box>
  )

  const connectionLabel = (c: Connection) => c.name

  return (
    <Box className="flex min-h-full">
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar className="gap-4">
          <IconButton color="inherit" edge="start" onClick={() => setMobileOpen(true)} sx={{ display: { md: 'none' } }}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: { xs: 0, md: 1 } }}>
            Painel
          </Typography>
          <FormControl size="small" sx={{ minWidth: 200, bgcolor: 'rgba(255,255,255,0.15)', borderRadius: 1, px: 1 }}>
            <InputLabel id="conn-label" sx={{ color: 'common.white' }}>
              Conexão ativa
            </InputLabel>
            <Select
              labelId="conn-label"
              label="Conexão ativa"
              value={connectionId ?? ''}
              onChange={(e) => setConnectionId(e.target.value === '' ? null : String(e.target.value))}
              displayEmpty
              sx={{ color: 'common.white', '.MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' } }}
            >
              <MenuItem value="">
                <em>Nenhuma</em>
              </MenuItem>
              {connections.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  {connectionLabel(c)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Typography variant="body2" noWrap sx={{ display: { xs: 'none', sm: 'block' }, maxWidth: 200 }}>
            {user?.email}
          </Typography>
          <IconButton color="inherit" onClick={() => void onLogout()} aria-label="sair">
            <LogoutIcon />
          </IconButton>
        </Toolbar>
      </AppBar>
      <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth } }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{ display: { xs: 'none', md: 'block' }, '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth } }}
          open
        >
          {drawer}
        </Drawer>
      </Box>
      <Box
        component="main"
        className="min-h-full flex-1 bg-slate-50 p-4 pt-20 md:pt-24"
        sx={{ width: { md: `calc(100% - ${drawerWidth}px)` } }}
      >
        <Outlet />
      </Box>
    </Box>
  )
}
