import { Block, CheckCircle, DeleteForever, EventAvailable, RestoreFromTrash, VisibilityRounded } from '@mui/icons-material'
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Grid,
  Link,
  Menu,
  MenuItem,
  Paper,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { platformApi, type LicenseMonths } from '../../api/endpoints/platform'
import { useAuthStore } from '../../stores/authStore'
import { useToastStore } from '../../stores/toastStore'
import { BusinessDetailDialog } from './BusinessDetailDialog'

import { t } from '../../i18n'
function LicenseCell({ expiresAt }: { expiresAt: string | null }) {
  if (!expiresAt) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t("No license set")}
      </Typography>
    )
  }

  const date = new Date(expiresAt)
  const daysLeft = Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  const expired = daysLeft < 0
  const expiringSoon = !expired && daysLeft <= 30

  return (
    <Stack spacing={0.25}>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
      </Typography>
      {expired ? (
        <Chip label={t("Expired")} size="small" color="error" variant="outlined" sx={{ width: 'fit-content' }} />
      ) : expiringSoon ? (
        <Chip label={t('{days} days left', { days: daysLeft })} size="small" color="warning" variant="outlined" sx={{ width: 'fit-content' }} />
      ) : (
        <Typography variant="caption" color="text.secondary">
          {daysLeft} {t("days left")}
        </Typography>
      )}
    </Stack>
  )
}

/** Trial / Trial ended / Paid at a glance — trials are the clients to call. */
function PlanChip({ plan, expiresAt }: { plan: string | null; expiresAt: string | null }) {
  const expired = !!expiresAt && new Date(expiresAt).getTime() <= Date.now()
  if (plan === 'trial') {
    return <Chip size="small" label={expired ? t("Trial ended") : t("Trial")} color={expired ? 'error' : 'info'} variant={expired ? 'filled' : 'outlined'} sx={{ fontWeight: 700 }} />
  }
  if (plan === 'paid') return <Chip size="small" label={t("Paid")} color="success" variant="outlined" sx={{ fontWeight: 700 }} />
  return <>{plan ?? '—'}</>
}

const LICENSE_OPTIONS: { months: LicenseMonths; label: string }[] = [
  { months: 1, label: '1 month' },
  { months: 3, label: '3 months' },
  { months: 6, label: '6 months' },
  { months: 12, label: '12 months' },
]

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="h5" sx={{ fontWeight: 800 }}>
          {value}
        </Typography>
      </CardContent>
    </Card>
  )
}

export function PlatformAdminPage() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const startImpersonation = useAuthStore((s) => s.startImpersonation)
  const [detailId, setDetailId] = useState<number | null>(null)
  const [showTrashed, setShowTrashed] = useState(false)
  const [reasonDialog, setReasonDialog] = useState<{ mode: 'delete' | 'restore'; id: number; name: string } | null>(null)
  const [reason, setReason] = useState('')
  const businessesQuery = useQuery({
    queryKey: ['platform', 'businesses', showTrashed],
    queryFn: () => platformApi.businesses(showTrashed),
  })
  const statsQuery = useQuery({ queryKey: ['platform', 'stats'], queryFn: () => platformApi.stats() })

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'active' | 'suspended' }) => platformApi.updateStatus(id, status),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['platform'] })
      useToastStore.getState().show(variables.status === 'active' ? t('Business activated.') : t('Business suspended.'), 'success')
    },
  })

  const extendLicenseMutation = useMutation({
    mutationFn: ({ id, months }: { id: number; months: LicenseMonths }) => platformApi.extendLicense(id, months),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['platform'] })
      useToastStore.getState().show(t('Marked paid — license extended by {n} month(s). Access is open again.', { n: variables.months }), 'success')
    },
  })
  const [extendMenu, setExtendMenu] = useState<{ anchor: HTMLElement; id: number } | null>(null)

  const deleteMutation = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) => platformApi.deleteBusiness(id, reason),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['platform'] })
      useToastStore.getState().show(data.message, 'success')
      closeReasonDialog()
    },
  })

  const restoreMutation = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) => platformApi.restoreBusiness(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['platform'] })
      useToastStore.getState().show(t("Business restored."), 'success')
      closeReasonDialog()
    },
  })

  const impersonateMutation = useMutation({
    mutationFn: (id: number) => platformApi.impersonate(id),
    onSuccess: ({ token, user }) => {
      startImpersonation(token, user)
      navigate('/dashboard')
      useToastStore.getState().show(t('Viewing Dukani as {name}.', { name: user.business?.name ?? user.name }), 'success')
    },
  })

  function closeReasonDialog() {
    setReasonDialog(null)
    setReason('')
  }

  function confirmReasonDialog() {
    if (!reasonDialog || !reason.trim()) return
    if (reasonDialog.mode === 'delete') {
      deleteMutation.mutate({ id: reasonDialog.id, reason: reason.trim() })
    } else {
      restoreMutation.mutate({ id: reasonDialog.id, reason: reason.trim() })
    }
  }

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 800, mb: 3 }}>
        {t("Platform Admin")}
      </Typography>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard label={t("Total businesses")} value={statsQuery.data?.total_businesses ?? '—'} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard label={t("Active")} value={statsQuery.data?.active_businesses ?? '—'} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard label={t("Suspended")} value={statsQuery.data?.suspended_businesses ?? '—'} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard label={t("Active in last 30 days")} value={statsQuery.data?.businesses_with_a_sale_last_30_days ?? '—'} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard label={t("Completed sales (all time)")} value={statsQuery.data?.total_completed_sales ?? '—'} />
        </Grid>
      </Grid>

      <Tabs value={showTrashed ? 1 : 0} onChange={(_, v) => setShowTrashed(v === 1)} sx={{ mb: 2 }}>
        <Tab label={t("Active businesses")} />
        <Tab label={t("Deleted businesses")} />
      </Tabs>

      <Paper variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>{t("Business")}</TableCell>
              <TableCell>{t("Category")}</TableCell>
              {showTrashed ? <TableCell>{t("Deletion reason")}</TableCell> : <TableCell>{t("Plan")}</TableCell>}
              <TableCell>{t("Currency")}</TableCell>
              <TableCell align="right">{t("Staff")}</TableCell>
              <TableCell>{t("Status")}</TableCell>
              <TableCell>{t("License")}</TableCell>
              <TableCell align="right">{t("Actions")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {businessesQuery.data?.map((b) => (
              <TableRow key={b.id} hover>
                <TableCell>
                  <Link component="button" underline="hover" sx={{ fontWeight: 600 }} onClick={() => setDetailId(b.id)}>
                    {b.name}
                  </Link>
                </TableCell>
                <TableCell>{b.category ?? '—'}</TableCell>
                {showTrashed ? (
                  <TableCell sx={{ maxWidth: 240 }}>
                    <Typography variant="body2" color="text.secondary" noWrap title={b.deletion_reason ?? undefined}>
                      {b.deletion_reason ?? '—'}
                    </Typography>
                  </TableCell>
                ) : (
                  <TableCell>
                    <PlanChip plan={b.plan} expiresAt={b.license_expires_at} />
                  </TableCell>
                )}
                <TableCell>{b.currency}</TableCell>
                <TableCell align="right">{b.users_count}</TableCell>
                <TableCell>
                  <Chip
                    label={b.status}
                    size="small"
                    color={b.status === 'active' ? 'success' : 'warning'}
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>
                  <LicenseCell expiresAt={b.license_expires_at} />
                </TableCell>
                <TableCell align="right">
                  <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                    {showTrashed ? (
                      <Button
                        size="small"
                        color="success"
                        variant="outlined"
                        startIcon={<RestoreFromTrash />}
                        onClick={() => setReasonDialog({ mode: 'restore', id: b.id, name: b.name })}
                      >
                        {t("Restore")}
                      </Button>
                    ) : (
                      <>
                        <Tooltip title={t("Sign in as this business's owner to see exactly what they see")}>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<VisibilityRounded />}
                            loading={impersonateMutation.isPending}
                            onClick={() => impersonateMutation.mutate(b.id)}
                          >
                            {t("View as Owner")}
                          </Button>
                        </Tooltip>
                        <Tooltip title={t("The client paid: extend their license (marks them Paid and unlocks access)")}>
                          <Button
                            size="small"
                            variant={b.plan === 'trial' ? 'contained' : 'outlined'}
                            color="success"
                            startIcon={<EventAvailable />}
                            loading={extendLicenseMutation.isPending && extendLicenseMutation.variables?.id === b.id}
                            onClick={(e) => setExtendMenu({ anchor: e.currentTarget, id: b.id })}
                          >
                            {b.plan === 'trial' ? t("Mark paid") : t("Extend")}
                          </Button>
                        </Tooltip>
                        {b.status === 'active' ? (
                          <Button
                            size="small"
                            color="warning"
                            startIcon={<Block />}
                            loading={statusMutation.isPending}
                            onClick={() => statusMutation.mutate({ id: b.id, status: 'suspended' })}
                          >
                            {t("Suspend")}
                          </Button>
                        ) : (
                          <Button
                            size="small"
                            color="success"
                            startIcon={<CheckCircle />}
                            loading={statusMutation.isPending}
                            onClick={() => statusMutation.mutate({ id: b.id, status: 'active' })}
                          >
                            {t("Activate")}
                          </Button>
                        )}
                        <Tooltip title={t("Soft delete this business — reversible from the Deleted businesses tab")}>
                          <Button
                            size="small"
                            color="error"
                            startIcon={<DeleteForever />}
                            onClick={() => setReasonDialog({ mode: 'delete', id: b.id, name: b.name })}
                          >
                            {t("Delete")}
                          </Button>
                        </Tooltip>
                      </>
                    )}
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Menu anchorEl={extendMenu?.anchor} open={!!extendMenu} onClose={() => setExtendMenu(null)}>
        {LICENSE_OPTIONS.map((o) => (
          <MenuItem
            key={o.months}
            onClick={() => {
              if (extendMenu) extendLicenseMutation.mutate({ id: extendMenu.id, months: o.months })
              setExtendMenu(null)
            }}
          >
            {t("Paid for")} {o.label}
          </MenuItem>
        ))}
      </Menu>
      <BusinessDetailDialog businessId={detailId} onClose={() => setDetailId(null)} />

      <Dialog open={!!reasonDialog} onClose={closeReasonDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {reasonDialog?.mode === 'delete' ? `Delete ${reasonDialog?.name}?` : `Restore ${reasonDialog?.name}?`}
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            {reasonDialog?.mode === 'delete' ? (
              <>
                {t("This signs out every staff member and blocks all access to")} <strong>{reasonDialog?.name}</strong>{t(". Its sales, products, and other records are kept and this can be undone later from the \"Deleted businesses\" tab.")}
              </>
            ) : (
              <>
                {t("This restores full access to")} <strong>{reasonDialog?.name}</strong> {t("— its staff can sign in again immediately.")}
              </>
            )}
          </DialogContentText>
          <TextField
            autoFocus
            fullWidth
            required
            multiline
            minRows={2}
            label={reasonDialog?.mode === 'delete' ? t("Reason for deleting this shop") : t("Reason for restoring this shop")}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            error={reason.trim() === ''}
            helperText={reason.trim() === '' ? t("A reason is required.") : ' '}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={closeReasonDialog}>{t("Cancel")}</Button>
          <Button
            color={reasonDialog?.mode === 'delete' ? 'error' : 'success'}
            variant="contained"
            disabled={!reason.trim()}
            loading={deleteMutation.isPending || restoreMutation.isPending}
            onClick={confirmReasonDialog}
          >
            {reasonDialog?.mode === 'delete' ? t("Delete business") : t("Restore business")}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
