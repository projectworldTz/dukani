import {
  Storefront,
  Restaurant,
  PhoneAndroid,
  LocalPharmacy,
  Checkroom,
  Construction,
  ContentCut,
  MenuBook,
  DirectionsCar,
  BakeryDining,
  SetMeal,
  Hotel,
  Warehouse,
  LocalGasStation,
  DevicesOther,
  MoreHoriz,
  type SvgIconComponent,
} from '@mui/icons-material'

import { t } from '../i18n'
export interface BusinessCategory {
  value: string
  label: string
  description: string
  icon: SvgIconComponent
}

/** Curated presets shown on the landing page and registration form — not an
 * exhaustive/enforced list (the backend stores whatever string is submitted, including
 * a custom "Other" value), just a fast start so this POS visibly supports any kind of
 * business rather than looking grocery-only. */
export const BUSINESS_CATEGORIES: BusinessCategory[] = [
  { value: 'Retail & Grocery', label: t("Retail & Grocery"), description: t("Minimarts, general stores, supermarkets"), icon: Storefront },
  { value: 'Restaurant & Bar', label: t("Restaurant & Bar"), description: t("Cafes, restaurants, bars, fast food"), icon: Restaurant },
  { value: 'Electronics & Phones', label: t("Electronics & Phones"), description: t("Gadgets, accessories, repairs"), icon: PhoneAndroid },
  { value: 'Pharmacy & Health', label: t("Pharmacy & Health"), description: t("Dedicated pharmacy platform: expiry, prescriptions"), icon: LocalPharmacy },
  { value: 'Fashion & Boutique', label: t("Fashion & Boutique"), description: t("Clothing, shoes, accessories"), icon: Checkroom },
  { value: 'Hardware & Construction', label: t("Hardware & Construction"), description: t("Building materials, tools"), icon: Construction },
  { value: 'Salon & Spa', label: t("Salon & Spa"), description: t("Hair, beauty, barbershops"), icon: ContentCut },
  { value: 'Bookstore & Stationery', label: t("Bookstore & Stationery"), description: t("Books, office and school supplies"), icon: MenuBook },
  { value: 'Auto Parts & Garage', label: t("Auto Parts & Garage"), description: t("Spare parts, repair shops"), icon: DirectionsCar },
  { value: 'Bakery & Confectionery', label: t("Bakery & Confectionery"), description: t("Bread, cakes, pastries"), icon: BakeryDining },
  { value: 'Butchery & Fresh Foods', label: t("Butchery & Fresh Foods"), description: t("Butchery platform: sell by kg, price board"), icon: SetMeal },
  { value: 'Hotel & Guesthouse', label: t("Hotel & Guesthouse"), description: t("Lodging, hospitality"), icon: Hotel },
  { value: 'Wholesale & Distribution', label: t("Wholesale & Distribution"), description: t("Bulk supply, B2B trading"), icon: Warehouse },
  { value: 'Fuel Station', label: t("Fuel Station"), description: t("Petrol stations, convenience shops"), icon: LocalGasStation },
  { value: 'Services & Other Trades', label: t("Services & Other Trades"), description: t("Repairs, workshops, general services"), icon: DevicesOther },
  { value: 'Other', label: t("Other"), description: t("Any other kind of business"), icon: MoreHoriz },
]
