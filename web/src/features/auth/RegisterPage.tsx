import { Alert, Box, Button, Container, Link, Paper, TextField, Typography } from '@mui/material'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { useState, type FormEvent } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { getFirebaseAuth } from '../../firebase/config'

export const RegisterPage = () => {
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
      await createUserWithEmailAndPassword(getFirebaseAuth(), email, password)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha no cadastro')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Container maxWidth="sm" className="flex min-h-full items-center justify-center py-8">
      <Paper className="w-full p-8">
        <Typography variant="h5" component="h1" gutterBottom>
          Criar conta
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
            label="Senha (mín. 6 caracteres)"
            type="password"
            value={password}
            onChange={(ev) => setPassword(ev.target.value)}
            required
            autoComplete="new-password"
            fullWidth
            inputProps={{ minLength: 6 }}
          />
          <Button type="submit" variant="contained" disabled={submitting} size="large">
            {submitting ? 'Criando…' : 'Cadastrar'}
          </Button>
          <Typography variant="body2" className="text-center">
            Já tem conta?{' '}
            <Link component={RouterLink} to="/login">
              Entrar
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Container>
  )
}
