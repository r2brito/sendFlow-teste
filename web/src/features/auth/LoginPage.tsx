import { Alert, Box, Button, Container, Link, Paper, TextField, Typography } from '@mui/material'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { useState, type FormEvent } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { getFirebaseAuth } from '../../firebase/config'

export const LoginPage = () => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await signInWithEmailAndPassword(getFirebaseAuth(), email, password)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha no login')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Container maxWidth="sm" className="flex min-h-full items-center justify-center py-8">
      <Paper className="w-full p-8">
        <Typography variant="h5" component="h1" gutterBottom>
          Entrar
        </Typography>
        <Box component="form" onSubmit={onSubmit} className="mt-4 flex flex-col gap-3">
          {error ? <Alert severity="error">{error}</Alert> : null}
          <TextField
            label="E-mail"
            type="email"
            value={email}
            onChange={(ev) => setEmail(ev.target.value)}
            required
            autoComplete="email"
            fullWidth
          />
          <TextField
            label="Senha"
            type="password"
            value={password}
            onChange={(ev) => setPassword(ev.target.value)}
            required
            autoComplete="current-password"
            fullWidth
          />
          <Button type="submit" variant="contained" disabled={submitting} size="large">
            {submitting ? 'Entrando…' : 'Entrar'}
          </Button>
          <Typography variant="body2" className="text-center">
            Não tem conta?{' '}
            <Link component={RouterLink} to="/register">
              Cadastre-se
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Container>
  )
}
