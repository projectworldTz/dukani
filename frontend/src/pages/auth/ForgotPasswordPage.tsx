import { zodResolver } from '@hookform/resolvers/zod'
import { StorefrontRounded } from '@mui/icons-material'
import { Alert, Box, Button, Paper, Stack, TextField, Typography } from '@mui/material'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import { authApi } from '../../api/endpoints/auth'

import { t } from '../../i18n'
const schema = z.object({ email: z.string().email() })
type FormValues = z.infer<typeof schema>

export function ForgotPasswordPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const mutation = useMutation({
    mutationFn: (data: FormValues) => authApi.forgotPassword(data.email),
  })

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
        background: 'radial-gradient(circle at 15% 15%, #DBEAFE 0%, #EFF6FF 35%, #EFF6FF 100%)',
      }}
    >
      <Paper
        elevation={0}
        sx={{ p: 5, width: '100%', maxWidth: 420, borderRadius: 4, boxShadow: '0 30px 60px -20px rgba(30, 58, 138, 0.35)' }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 3 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(135deg, #60A5FA 0%, #2563EB 100%)',
              boxShadow: '0 4px 14px rgba(37, 99, 235, 0.45)',
            }}
          >
            <StorefrontRounded sx={{ color: '#0B1A3A', fontSize: 20 }} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 800 }}>
            {t("Dukani")}
          </Typography>
        </Box>

        <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5 }}>
          {t("Forgot your password?")}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {t("Enter your account email and we'll send you a link to reset it.")}
        </Typography>

        {mutation.isSuccess ? (
          <Alert severity="success">{mutation.data.message}</Alert>
        ) : (
          <form onSubmit={handleSubmit((data) => mutation.mutate(data))}>
            <Stack spacing={2}>
              <TextField label={t("Email")} type="email" fullWidth autoFocus {...register('email')} error={!!errors.email} helperText={errors.email?.message} />
              <Button
                type="submit"
                variant="contained"
                size="large"
                loading={mutation.isPending}
                sx={{
                  py: 1.25,
                  fontWeight: 700,
                  textTransform: 'none',
                  fontSize: 15,
                  background: 'linear-gradient(135deg, #2563EB 0%, #3B82F6 100%)',
                  '&:hover': { background: 'linear-gradient(135deg, #1D4ED8 0%, #2563EB 100%)' },
                }}
              >
                {t("Send reset link")}
              </Button>
            </Stack>
          </form>
        )}

        <Typography variant="body2" sx={{ mt: 3, textAlign: 'center' }} color="text.secondary">
          <Link to="/login" style={{ color: '#2563EB', fontWeight: 600, textDecoration: 'none' }}>
            {t("Back to sign in")}
          </Link>
        </Typography>
      </Paper>
    </Box>
  )
}
