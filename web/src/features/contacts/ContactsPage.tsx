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
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore'
import { useState } from 'react'
import { COL_CONTACTS } from '../../firebase/collections'
import { getDb } from '../../firebase/config'
import { validatePhone } from '../../lib/phone'
import { useAuthUser } from '../auth/useAuthUser'
import { useActiveConnection } from '../connections/useActiveConnection'
import { useContactsList } from './useContactsList'

export const ContactsPage = () => {
  const { user } = useAuthUser()
  const { connectionId } = useActiveConnection()
  const { items, loading, error } = useContactsList(user?.uid ?? null, connectionId)
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const openCreate = () => {
    setEditId(null)
    setName('')
    setPhone('')
    setFormError(null)
    setOpen(true)
  }

  const openEdit = (id: string, n: string, p: string) => {
    setEditId(id)
    setName(n)
    setPhone(p)
    setFormError(null)
    setOpen(true)
  }

  const onSave = async () => {
    if (!user || !connectionId || !name.trim()) {
      return
    }
    const phoneCheck = validatePhone(phone)
    if (!phoneCheck.ok) {
      setFormError(phoneCheck.error)
      return
    }
    setFormError(null)
    setSaving(true)
    try {
      const db = getDb()
      if (editId) {
        await updateDoc(doc(db, COL_CONTACTS, editId), {
          name: name.trim(),
          phone: phoneCheck.value,
        })
      } else {
        await addDoc(collection(db, COL_CONTACTS), {
          ownerId: user.uid,
          connectionId,
          name: name.trim(),
          phone: phoneCheck.value,
          createdAt: serverTimestamp(),
        })
      }
      setOpen(false)
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async (id: string) => {
    if (!window.confirm('Excluir este contato?')) {
      return
    }
    await deleteDoc(doc(getDb(), COL_CONTACTS, id))
  }

  if (!connectionId) {
    return <Alert severity="info">Selecione uma conexão no menu superior para ver e editar contatos.</Alert>
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Contatos
      </Typography>
      {error ? <Alert severity="error">{error.message}</Alert> : null}
      {loading ? <Typography>Carregando…</Typography> : null}
      <List dense>
        {items.map((c) => (
          <ListItem
            key={c.id}
            secondaryAction={
              <Box>
                <IconButton edge="end" aria-label="editar" onClick={() => openEdit(c.id, c.name, c.phone)}>
                  <EditIcon />
                </IconButton>
                <IconButton edge="end" aria-label="excluir" onClick={() => void onDelete(c.id)}>
                  <DeleteIcon />
                </IconButton>
              </Box>
            }
            sx={{ bgcolor: 'background.paper', borderRadius: 1, mb: 1 }}
          >
            <ListItemText primary={c.name} secondary={c.phone} />
          </ListItem>
        ))}
      </List>

      <Fab color="primary" aria-label="adicionar" onClick={openCreate} sx={{ position: 'fixed', bottom: 24, right: 24 }}>
        <AddIcon />
      </Fab>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>{editId ? 'Editar contato' : 'Novo contato'}</DialogTitle>
        <DialogContent className="flex flex-col gap-2 pt-2">
          {formError ? <Alert severity="error">{formError}</Alert> : null}
          <TextField autoFocus label="Nome" value={name} onChange={(e) => setName(e.target.value)} fullWidth />
          <TextField label="Telefone" value={phone} onChange={(e) => setPhone(e.target.value)} fullWidth />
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
