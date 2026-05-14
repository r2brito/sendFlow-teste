import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormLabel,
  IconButton,
  Radio,
  RadioGroup,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from '@mui/material'
import { addDoc, collection, deleteDoc, doc, serverTimestamp, Timestamp, updateDoc } from 'firebase/firestore'
import { useMemo, useState } from 'react'
import { COL_MESSAGES } from '../../firebase/collections'
import { getDb } from '../../firebase/config'
import { filterMessagesByTab, type MessageFilterTab } from '../../lib/messageFilters'
import type { Contact } from '../../types/models'
import type { Message } from '../../types/models'
import { useAuthUser } from '../auth/useAuthUser'
import { useActiveConnection } from '../connections/useActiveConnection'
import { useContactsList } from '../contacts/useContactsList'
import { useMessagesList } from './useMessagesList'

const formatTs = (t: Timestamp | null): string => {
  if (!t) {
    return '—'
  }
  try {
    return t.toDate().toLocaleString('pt-BR')
  } catch {
    return '—'
  }
}

const defaultScheduleInput = (): string => {
  const d = new Date()
  d.setMinutes(d.getMinutes() + 30)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export const MessagesPage = () => {
  const { user } = useAuthUser()
  const { connectionId } = useActiveConnection()
  const { items: contacts } = useContactsList(user?.uid ?? null, connectionId)
  const { items: messages, loading, error } = useMessagesList(user?.uid ?? null, connectionId)
  const [tab, setTab] = useState<MessageFilterTab>('all')
  const filtered = useMemo(() => filterMessagesByTab(messages, tab), [messages, tab])

  const [body, setBody] = useState('')
  const [selectedContacts, setSelectedContacts] = useState<Contact[]>([])
  const [mode, setMode] = useState<'now' | 'scheduled'>('now')
  const [scheduleAt, setScheduleAt] = useState(defaultScheduleInput)
  const [composeError, setComposeError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [editOpen, setEditOpen] = useState(false)
  const [editMsg, setEditMsg] = useState<Message | null>(null)
  const [editBody, setEditBody] = useState('')
  const [editContacts, setEditContacts] = useState<Contact[]>([])
  const [editMode, setEditMode] = useState<'now' | 'scheduled'>('now')
  const [editScheduleAt, setEditScheduleAt] = useState('')
  const [editSaving, setEditSaving] = useState(false)

  const resetCompose = () => {
    setBody('')
    setSelectedContacts([])
    setMode('now')
    setScheduleAt(defaultScheduleInput())
    setComposeError(null)
  }

  const onCreate = async () => {
    if (!user || !connectionId) {
      return
    }
    if (!body.trim()) {
      setComposeError('Digite o texto da mensagem.')
      return
    }
    if (selectedContacts.length === 0) {
      setComposeError('Selecione ao menos um contato.')
      return
    }
    if (mode === 'scheduled') {
      const d = new Date(scheduleAt)
      if (Number.isNaN(d.getTime()) || d.getTime() <= Date.now()) {
        setComposeError('Escolha um horário futuro para agendar.')
        return
      }
    }
    setComposeError(null)
    setSaving(true)
    try {
      const db = getDb()
      const contactIds = selectedContacts.map((c) => c.id)
      if (mode === 'now') {
        await addDoc(collection(db, COL_MESSAGES), {
          ownerId: user.uid,
          connectionId,
          body: body.trim(),
          contactIds,
          status: 'sent',
          scheduledAt: null,
          sentAt: serverTimestamp(),
          createdAt: serverTimestamp(),
        })
      } else {
        const d = new Date(scheduleAt)
        await addDoc(collection(db, COL_MESSAGES), {
          ownerId: user.uid,
          connectionId,
          body: body.trim(),
          contactIds,
          status: 'scheduled',
          scheduledAt: Timestamp.fromDate(d),
          sentAt: null,
          createdAt: serverTimestamp(),
        })
      }
      resetCompose()
    } finally {
      setSaving(false)
    }
  }

  const openEdit = (m: Message) => {
    setEditMsg(m)
    setEditBody(m.body)
    setEditContacts(contacts.filter((c) => m.contactIds.includes(c.id)))
    const isSched = m.status === 'scheduled' && m.scheduledAt
    setEditMode(isSched ? 'scheduled' : 'now')
    if (m.scheduledAt) {
      const d = m.scheduledAt.toDate()
      const pad = (n: number) => String(n).padStart(2, '0')
      setEditScheduleAt(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`)
    } else {
      setEditScheduleAt(defaultScheduleInput())
    }
    setEditOpen(true)
  }

  const onSaveEdit = async () => {
    if (!editMsg || !user) {
      return
    }
    if (!editBody.trim() || editContacts.length === 0) {
      return
    }
    if (editMode === 'scheduled') {
      const d = new Date(editScheduleAt)
      if (Number.isNaN(d.getTime()) || d.getTime() <= Date.now()) {
        return
      }
    }
    setEditSaving(true)
    try {
      const db = getDb()
      const contactIds = editContacts.map((c) => c.id)
      if (editMode === 'now') {
        await updateDoc(doc(db, COL_MESSAGES, editMsg.id), {
          body: editBody.trim(),
          contactIds,
          status: 'sent',
          scheduledAt: null,
          sentAt: serverTimestamp(),
        })
      } else {
        const d = new Date(editScheduleAt)
        await updateDoc(doc(db, COL_MESSAGES, editMsg.id), {
          body: editBody.trim(),
          contactIds,
          status: 'scheduled',
          scheduledAt: Timestamp.fromDate(d),
          sentAt: null,
        })
      }
      setEditOpen(false)
      setEditMsg(null)
    } finally {
      setEditSaving(false)
    }
  }

  const onDelete = async (id: string) => {
    if (!window.confirm('Excluir esta mensagem?')) {
      return
    }
    await deleteDoc(doc(getDb(), COL_MESSAGES, id))
  }

  if (!connectionId) {
    return <Alert severity="info">Selecione uma conexão para gerenciar mensagens.</Alert>
  }

  return (
    <Box className="flex flex-col gap-6">
      <Typography variant="h4">Mensagens</Typography>
      <Typography variant="body2" color="text.secondary">
        O envio é simulado: gravamos no Firestore. Mensagens agendadas passam para &quot;enviadas&quot; no horário (Cloud Function).
      </Typography>

      <Card variant="outlined">
        <CardContent className="flex flex-col gap-3">
          <Typography variant="h6">Nova mensagem</Typography>
          {composeError ? <Alert severity="warning">{composeError}</Alert> : null}
          <TextField label="Texto" value={body} onChange={(e) => setBody(e.target.value)} multiline minRows={3} fullWidth />
          <Autocomplete
            multiple
            options={contacts}
            value={selectedContacts}
            onChange={(_, v) => setSelectedContacts(v)}
            getOptionLabel={(o) => `${o.name} (${o.phone})`}
            renderInput={(params) => <TextField {...params} label="Contatos" placeholder="Selecione" />}
          />
          <FormControl>
            <FormLabel>Envio</FormLabel>
            <RadioGroup row value={mode} onChange={(e) => setMode(e.target.value as 'now' | 'scheduled')}>
              <FormControlLabel value="now" control={<Radio />} label="Enviar agora (fake)" />
              <FormControlLabel value="scheduled" control={<Radio />} label="Agendar" />
            </RadioGroup>
          </FormControl>
          {mode === 'scheduled' ? (
            <TextField
              label="Disparo"
              type="datetime-local"
              value={scheduleAt}
              onChange={(e) => setScheduleAt(e.target.value)}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
          ) : null}
          <Box>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => void onCreate()} disabled={saving}>
              Salvar mensagem
            </Button>
          </Box>
        </CardContent>
      </Card>

      <Box>
        <Tabs value={tab} onChange={(_, v: MessageFilterTab) => setTab(v)} className="mb-2">
          <Tab label="Todas" value="all" />
          <Tab label="Agendadas" value="scheduled" />
          <Tab label="Enviadas" value="sent" />
        </Tabs>
        {error ? <Alert severity="error">{error.message}</Alert> : null}
        {loading ? <Typography>Carregando…</Typography> : null}
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Texto</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Contatos</TableCell>
              <TableCell>Agendado</TableCell>
              <TableCell>Enviado em</TableCell>
              <TableCell align="right">Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((m) => (
              <TableRow key={m.id}>
                <TableCell sx={{ maxWidth: 280 }}>{m.body}</TableCell>
                <TableCell>
                  <Chip size="small" label={m.status === 'scheduled' ? 'Agendada' : 'Enviada'} color={m.status === 'scheduled' ? 'warning' : 'success'} />
                </TableCell>
                <TableCell>{m.contactIds.length}</TableCell>
                <TableCell>{formatTs(m.scheduledAt)}</TableCell>
                <TableCell>{formatTs(m.sentAt)}</TableCell>
                <TableCell align="right">
                  <IconButton aria-label="editar" onClick={() => openEdit(m)} size="small">
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton aria-label="excluir" onClick={() => void onDelete(m.id)} size="small">
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>

      <Dialog open={editOpen} onClose={() => setEditOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Editar mensagem</DialogTitle>
        <DialogContent className="flex flex-col gap-2 pt-2">
          <TextField label="Texto" value={editBody} onChange={(e) => setEditBody(e.target.value)} multiline minRows={3} fullWidth />
          <Autocomplete
            multiple
            options={contacts}
            value={editContacts}
            onChange={(_, v) => setEditContacts(v)}
            getOptionLabel={(o) => `${o.name} (${o.phone})`}
            renderInput={(params) => <TextField {...params} label="Contatos" />}
          />
          <FormControl>
            <FormLabel>Envio</FormLabel>
            <RadioGroup row value={editMode} onChange={(e) => setEditMode(e.target.value as 'now' | 'scheduled')}>
              <FormControlLabel value="now" control={<Radio />} label="Marcar como enviada agora" />
              <FormControlLabel value="scheduled" control={<Radio />} label="Reagendar" />
            </RadioGroup>
          </FormControl>
          {editMode === 'scheduled' ? (
            <TextField
              label="Disparo"
              type="datetime-local"
              value={editScheduleAt}
              onChange={(e) => setEditScheduleAt(e.target.value)}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)}>Fechar</Button>
          <Button variant="contained" onClick={() => void onSaveEdit()} disabled={editSaving}>
            Salvar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
