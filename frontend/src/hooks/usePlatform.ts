import { useAuthStore } from '../stores/authStore'

import { t } from '../i18n'
/**
 * Which product the signed-in business is using. Pharmacy & Health businesses get the
 * pharmacy platform (medicines, batches & expiry, prescriptions, controlled drugs);
 * everyone else gets the general POS.
 */
export function usePlatform() {
  const platform = useAuthStore((s) => s.user?.business?.platform ?? 'general')
  const isPharmacy = platform === 'pharmacy'
  const isButchery = platform === 'butchery'

  return {
    platform,
    isPharmacy,
    isButchery,
    /** Words that change between platforms, so screens read naturally for each trade. */
    terms: isPharmacy
      ? { product: t('medicine'), products: t('Medicines'), productsPath: '/medicines', sell: t('Dispense'), brand: t('Pharmacy') }
      : isButchery
        ? { product: t('product'), products: t('Products'), productsPath: '/products', sell: t('Sell'), brand: t('Butchery') }
        : { product: t('product'), products: t('Products'), productsPath: '/products', sell: t('Sell'), brand: 'POS' },
  }
}
