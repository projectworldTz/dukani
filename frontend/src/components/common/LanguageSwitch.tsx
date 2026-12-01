import { TranslateRounded } from '@mui/icons-material'
import { Button, ListItemIcon, MenuItem, type ButtonProps } from '@mui/material'
import { getLang, setLang } from '../../i18n'

/** Label of the language you would switch *to* — always written in that language. */
function otherLanguage() {
  return getLang() === 'sw' ? { lang: 'en' as const, label: 'English' } : { lang: 'sw' as const, label: 'Kiswahili' }
}

export function LanguageButton(props: ButtonProps) {
  const other = otherLanguage()
  return (
    <Button size="small" color="inherit" startIcon={<TranslateRounded />} onClick={() => setLang(other.lang)} {...props}>
      {other.label}
    </Button>
  )
}

export function LanguageMenuItem() {
  const other = otherLanguage()
  return (
    <MenuItem onClick={() => setLang(other.lang)}>
      <ListItemIcon>
        <TranslateRounded fontSize="small" />
      </ListItemIcon>
      {other.label}
    </MenuItem>
  )
}
