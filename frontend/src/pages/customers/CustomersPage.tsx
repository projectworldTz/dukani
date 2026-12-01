import { Add } from '@mui/icons-material'
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { customersApi, type CustomerRecord } from '../../api/endpoints/customers'
import { useAuthStore } from '../../stores/authStore'

import { t } from '../../i18n'
export function CustomersPage() {
  const queryClient = useQueryClient()
  const currency = useAuthStore((s) => s.user?.business?.currency ?? '')
  const [searchParams] = useSearchParams()
  const [dialogOpen, setDialogOpen] = useState(() => searchParams.get('new') === '1')
  const [form, setForm] = useState<Partial<CustomerRecord>>({ customer_type: 'retail', credit_limit: 0 })

  const customersQuery = useQuery({ queryKey: ['customers'], queryFn: () => customersApi.list() })

  const createMutation = useMutation({
    mutationFn: () => customersApi.create(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] })
      setDialogOpen(false)
      setForm({ customer_type: 'retail', credit_limit: 0 })
    },
    meta: { successMessage: t("Customer added.") },
  })

  return (
    <Box>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' }, mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 800 }}>
          {t("Customers")}
        </Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => setDialogOpen(true)}>
          {t("Add customer")}
        </Button>
      </Stack>

      <Paper variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>{t("Name")}</TableCell>
              <TableCell>{t("Phone")}</TableCell>
              <TableCell>{t("Type")}</TableCell>
              <TableCell align="right">{t("Loyalty points")}</TableCell>
              <TableCell align="right">{t("Credit limit")}</TableCell>
              <TableCell align="right">{t("Outstanding")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {customersQuery.data?.map((c) => (
              <TableRow key={c.id}>
                <TableCell>{c.name}</TableCell>
                <TableCell>{c.phone ?? '—'}</TableCell>
                <TableCell>
                  <Chip label={c.customer_type} size="small" variant="outlined" />
                </TableCell>
                <TableCell align="right">{c.loyalty_points}</TableCell>
                <TableCell align="right">
                  {currency} {Number(c.credit_limit).toLocaleString()}
                </TableCell>
                <TableCell align="right">
                  {c.outstanding_balance > 0 ? (
                    <Chip label={`${currency} ${c.outstanding_balance.toLocaleString()}`} size="small" color="warning" />
                  ) : (
                    '—'
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>{t("Add customer")}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label={t("Name")} value={form.name ?? ''} onChange={(e) => setForm({ ...form, name: e.target.value })} fullWidth />
            <TextField label={t("Phone")} value={form.phone ?? ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} fullWidth />
            <TextField label={t("Email")} value={form.email ?? ''} onChange={(e) => setForm({ ...form, email: e.target.value })} fullWidth />
            <TextField
              select
              label={t("Customer type")}
              value={form.customer_type ?? 'retail'}
              onChange={(e) => setForm({ ...form, customer_type: e.target.value as 'retail' | 'wholesale' })}
              fullWidth
            >
              <MenuItem value="retail">{t("Retail")}</MenuItem>
              <MenuItem value="wholesale">{t("Wholesale")}</MenuItem>
            </TextField>
            <TextField
              label={t("Credit limit")}
              type="number"
              value={form.credit_limit ?? 0}
              onChange={(e) => setForm({ ...form, credit_limit: Number(e.target.value) })}
              fullWidth
              helperText={t("Maximum amount this customer may owe on credit sales")}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDialogOpen(false)}>{t("Cancel")}</Button>
          <Button variant="contained" disabled={!form.name} loading={createMutation.isPending} onClick={() => createMutation.mutate()}>
            {t("Create")}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
