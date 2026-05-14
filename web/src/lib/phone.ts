export const parsePhone = (raw: string): string => raw.replace(/\s+/g, '').trim()

export const validatePhone = (raw: string): { ok: true; value: string } | { ok: false; error: string } => {
  const value = parsePhone(raw)
  if (value.length < 8) {
    return { ok: false, error: 'Telefone muito curto' }
  }
  if (value.length > 32) {
    return { ok: false, error: 'Telefone muito longo' }
  }
  return { ok: true, value }
}
