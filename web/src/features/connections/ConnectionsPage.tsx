import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Fab,
  IconButton,
  List,
  ListItem,
  ListItemText,
  TextField,
  Typography,
} from '@mui/material'
import { addDoc, collection, serverTimestamp, updateDoc, doc } from 'firebase/firestore'
import { useState } from 'react'
import { getDb } from '../../firebase/config'
import { COL_CONNECTIONS } from '../../firebase/collections'
import { useAuthUser } from '../auth/useAuthUser'
import { useActiveConnection } from './useActiveConnection'
import { useConnectionsList } from './useConnectionsList'
import { deleteConnectionCascade } from '../../lib/deleteConnection'

export const ConnectionsPage = () => {
  const { user } = useAuthUser()
  const { setConnectionId, connectionId } = useActiveConnection()
  const { items, loading, error } = useConnectionsList(user?.uid ?? null)
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)

  const openCreate = () => {
    setEditId(null)
    setName('')
    setOpen(true)
  }

  const openEdit = (id: string, current: string) => {
    setEditId(id)
    setName(current)
    setOpen(true)
  }

  const onSave = async () => {
    if (!user || !name.trim()) {
      return
    }
    setSaving(true)
    try {
      const db = getDb()
      if (editId) {
        await updateDoc(doc(db, COL_CONNECTIONS, editId), { name: name.trim() })
      } else {
        await addDoc(collection(db, COL_CONNECTIONS), {
          ownerId: user.uid,
          name: name.trim(),
          createdAt: serverTimestamp(),
        })
      }
      setOpen(false)
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async (id: string) => {
    if (!user) {
      return
    }
    if (!window.confirm('Excluir conexão e todos os contatos e mensagens vinculados?')) {
      return
    }
    await deleteConnectionCascade(getDb(), user.uid, id)
    if (connectionId === id) {
      setConnectionId(null)
    }
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Conexões
      </Typography>
      <Typography variant="body2" color="text.secondary" className="mb-4">
        Cada conexão agrupa contatos e mensagens. Selecione uma conexão no topo para trabalhar nela.
      </Typography>
      {error ? <Alert severity="error">{error.message}</Alert> : null}
      {loading ? <Typography>Carregando…</Typography> : null}
      <List dense>
        {items.map((c) => (
          <ListItem
            key={c.id}
            secondaryAction={
              <Box>
                <IconButton edge="end" aria-label="editar" onClick={() => openEdit(c.id, c.name)}>
                  <EditIcon />
                </IconButton>
                <IconButton edge="end" aria-label="excluir" onClick={() => void onDelete(c.id)}>
                  <DeleteIcon />
                </IconButton>
              </Box>
            }
            sx={{ bgcolor: connectionId === c.id ? 'action.selected' : undefined, borderRadius: 1, mb: 1 }}
          >
            <ListItemText
              primary={c.name}
              secondary={connectionId === c.id ? 'Conexão ativa' : 'Clique para ativar'}
              onClick={() => setConnectionId(c.id)}
              sx={{ cursor: 'pointer' }}
            />
          </ListItem>
        ))}
      </List>

      <Fab color="primary" aria-label="adicionar" onClick={openCreate} sx={{ position: 'fixed', bottom: 24, right: 24 }}>
        <AddIcon />
      </Fab>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>{editId ? 'Editar conexão' : 'Nova conexão'}</DialogTitle>
        <DialogContent className="flex flex-col gap-2 pt-2">
          <TextField autoFocus label="Nome" value={name} onChange={(e) => setName(e.target.value)} fullWidth />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={() => void onSave()} disabled={saving || !name.trim()}>
            Salvar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
