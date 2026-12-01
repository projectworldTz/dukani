import { Alert, Box, Button, FormControlLabel, MenuItem, Paper, Stack, Switch, TextField, Typography } from '@mui/material'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { businessApi } from '../../api/endpoints/business'
import { useAuthStore } from '../../stores/authStore'

import { t } from '../../i18n'
export function SettingsPage() {
  const queryClient = useQueryClient()
  const { user, setUser } = useAuthStore()
  const query = useQuery({ queryKey: ['business-settings'], queryFn: businessApi.settings })
  const [form, setForm] = useState<Record<string, string>>({})
  const [loyaltyEnabled, setLoyaltyEnabled] = useState(false)
  const [efdEnabled, setEfdEnabled] = useState(false)
  const advancedEnabled = !!user?.business?.advanced_features

  // Saved immediately (no "Save" click needed) so the menu changes the moment it is flipped.
  const advancedMutation = useMutation({
    mutationFn: (enabled: boolean) => businessApi.updateSettings({ advanced_features: enabled }),
    onSuccess: (_, enabled) => {
      queryClient.invalidateQueries({ queryKey: ['business-settings'] })
      const current = useAuthStore.getState().user
      if (current?.business) setUser({ ...current, business: { ...current.business, advanced_features: enabled } })
    },
    meta: { successMessage: t("Menu updated.") },
  })

  useEffect(() => {
    if (query.data) {
      setForm({
        name: query.data.business.name ?? '',
        currency: query.data.business.currency ?? '',
        address: query.data.settings?.address ?? '',
        phone: query.data.settings?.phone ?? '',
        email: query.data.settings?.email ?? '',
        tin: query.data.settings?.tin ?? '',
        default_tax_rate: String(query.data.settings?.default_tax_rate ?? '0'),
        receipt_footer_text: query.data.settings?.receipt_footer_text ?? '',
        loyalty_spend_per_point: String(query.data.settings?.loyalty_spend_per_point ?? '10000'),
        loyalty_point_value: String(query.data.settings?.loyalty_point_value ?? '0'),
        vrn: query.data.settings?.vrn ?? '',
        efd_serial: query.data.settings?.efd_serial ?? '',
        efd_uin: query.data.settings?.efd_uin ?? '',
        tax_office: query.data.settings?.tax_office ?? '',
        receipt_paper_size: query.data.settings?.receipt_paper_size ?? '80mm',
      })
      setLoyaltyEnabled(!!query.data.settings?.loyalty_enabled)
      setEfdEnabled(!!query.data.settings?.efd_enabled)
    }
  }, [query.data])

  const mutation = useMutation({
    mutationFn: () =>
      businessApi.updateSettings({
        ...form,
        default_tax_rate: Number(form.default_tax_rate),
        loyalty_enabled: loyaltyEnabled,
        loyalty_spend_per_point: Number(form.loyalty_spend_per_point),
        loyalty_point_value: Number(form.loyalty_point_value),
        efd_enabled: efdEnabled,
      }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['business-settings'] })
      if (user && data?.business) {
        setUser({ ...user, business: { ...(user.business ?? {}), ...data.business, advanced_features: !!data.settings?.advanced_features } })
      }
    },
    meta: { successMessage: t("Settings saved.") },
  })

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 800 }} gutterBottom>
        {t("Settings")}
      </Typography>

      <Paper variant="outlined" sx={{ p: 3, maxWidth: 480, mb: 3, borderRadius: 3 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
          {t("Advanced features")}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          {t("Most shops don't need these. Turn them on if you have several branches or a bigger team that needs suppliers, purchase orders, stock transfers, stock taking, quotations, custom roles or the audit log.")}
        </Typography>
        <FormControlLabel
          control={
            <Switch
              checked={advancedEnabled}
              disabled={advancedMutation.isPending}
              onChange={(e) => advancedMutation.mutate(e.target.checked)}
            />
          }
          label={advancedEnabled ? t("Advanced features are ON") : t("Advanced features are OFF (simple mode)")}
        />
      </Paper>

      <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1 }}>
        {t("Business details")}
      </Typography>
      <Paper variant="outlined" sx={{ p: 3, maxWidth: 480, borderRadius: 3 }}>
        <Stack spacing={2}>
          <TextField label={t("Business Name")} value={form.name ?? ''} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <TextField label={t("Currency")} value={form.currency ?? ''} onChange={(e) => setForm({ ...form, currency: e.target.value })} />
          <TextField label={t("Address")} value={form.address ?? ''} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <TextField label={t("Phone")} value={form.phone ?? ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <TextField label={t("Email")} value={form.email ?? ''} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <TextField label={t("TIN")} value={form.tin ?? ''} onChange={(e) => setForm({ ...form, tin: e.target.value })} />
          <TextField label={t("VRN")} value={form.vrn ?? ''} onChange={(e) => setForm({ ...form, vrn: e.target.value })} />
          <TextField select label={t("Thermal receipt width")} value={form.receipt_paper_size ?? '80mm'} onChange={(e) => setForm({ ...form, receipt_paper_size: e.target.value })}>
            <MenuItem value="58mm">{t("58mm printer")}</MenuItem>
            <MenuItem value="80mm">{t("80mm printer")}</MenuItem>
          </TextField>
          <TextField
            label={t("Default tax rate (%)")}
            type="number"
            value={form.default_tax_rate ?? ''}
            onChange={(e) => setForm({ ...form, default_tax_rate: e.target.value })}
          />
          <TextField
            label={t("Receipt footer text")}
            multiline
            rows={2}
            value={form.receipt_footer_text ?? ''}
            onChange={(e) => setForm({ ...form, receipt_footer_text: e.target.value })}
          />

          <FormControlLabel
            control={<Switch checked={loyaltyEnabled} onChange={(e) => setLoyaltyEnabled(e.target.checked)} />}
            label={t("Enable loyalty points")}
          />
          <FormControlLabel control={<Switch checked={efdEnabled} onChange={(e) => setEfdEnabled(e.target.checked)} />} label={t("Enable EFD/VFD fiscal receipts")} />
          {efdEnabled && (
            <Stack spacing={2} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
              <Alert severity="info">{t("Enable this only after an approved EFD/VFD provider has configured the server gateway credentials.")}</Alert>
              <TextField label={t("EFD serial number")} required value={form.efd_serial ?? ''} onChange={(e) => setForm({ ...form, efd_serial: e.target.value })} />
              <TextField label={t("EFD UIN")} required value={form.efd_uin ?? ''} onChange={(e) => setForm({ ...form, efd_uin: e.target.value })} />
              <TextField label={t("TRA tax office")} required value={form.tax_office ?? ''} onChange={(e) => setForm({ ...form, tax_office: e.target.value })} />
            </Stack>
          )}
          {loyaltyEnabled && (
            <>
              <TextField
                label={t('Spend per point ({currency})', { currency: form.currency })}
                type="number"
                value={form.loyalty_spend_per_point ?? ''}
                onChange={(e) => setForm({ ...form, loyalty_spend_per_point: e.target.value })}
                helperText={t("E.g. 10000 = customers earn 1 point per 10,000 spent")}
              />
              <TextField
                label={t('Value per point ({currency})', { currency: form.currency })}
                type="number"
                value={form.loyalty_point_value ?? ''}
                onChange={(e) => setForm({ ...form, loyalty_point_value: e.target.value })}
                helperText={t("How much one redeemed point is worth off at checkout")}
              />
            </>
          )}

          <Button variant="contained" loading={mutation.isPending} onClick={() => mutation.mutate()} sx={{ alignSelf: 'flex-start' }}>
            {t("Save")}
          </Button>
        </Stack>
      </Paper>
    </Box>
  )
}
