import { createI18n } from 'vue-i18n'
import en from './locales/en.json'
import th from './locales/th.json'

const messages = {
  en,
  th
}

const i18n = createI18n({
  legacy: false, // ใช้ Composition API
  locale: 'th', // ค่าเริ่มต้น
  fallbackLocale: 'en',
  messages
})

export default i18n
