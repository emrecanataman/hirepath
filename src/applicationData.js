import { platformOptions, statusOptions, workModelOptions } from './constants/options.js'

export const STORAGE_KEY = 'hirepath-applications'
export const fields = [
  'id', 'company', 'position', 'applicationDate', 'status',
  'location', 'workModel', 'platform', 'jobUrl', 'notes',
]

export function localDate(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

function validUrl(value) {
  if (!value) return true
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

// Form ve yedek dosyaları aynı veri kurallarından geçer.
export function validateApplication(input) {
  const errors = {}
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { errors: { form: 'Geçersiz başvuru kaydı.' } }
  for (const field of fields.slice(1)) {
    if (typeof input[field] !== 'string') errors[field] = 'Metin değeri gerekli.'
  }
  if (Object.keys(errors).length) return { errors }
  const application = Object.fromEntries(fields.slice(1).map((field) => [field, input[field].trim()]))
  if (!application.company) errors.company = 'Şirket adı gerekli.'
  if (!application.position) errors.position = 'Pozisyon adı gerekli.'
  if (!validDate(application.applicationDate)) errors.applicationDate = 'Geçerli bir tarih girin.'
  if (!statusOptions.some(([key]) => key === application.status)) errors.status = 'Geçerli bir durum seçin.'
  if (!workModelOptions.some(([key]) => key === application.workModel)) errors.workModel = 'Geçerli bir çalışma modeli seçin.'
  if (!platformOptions.some(([key]) => key === application.platform)) errors.platform = 'Geçerli bir platform seçin.'
  if (!validUrl(application.jobUrl)) errors.jobUrl = 'HTTP veya HTTPS bağlantısı girin.'
  return { application, errors }
}

export function validateBackup(data) {
  if (!Array.isArray(data)) throw new Error('Yedek dosyası bir başvuru listesi içermeli.')
  const ids = new Set()
  return data.map((entry, index) => {
    if (typeof entry?.id !== 'string' || !entry.id.trim() || ids.has(entry.id)) {
      throw new Error(`${index + 1}. kaydın ID alanı eksik veya tekrarlanıyor.`)
    }
    ids.add(entry.id)
    const { application, errors } = validateApplication(entry)
    if (Object.keys(errors).length) throw new Error(`${index + 1}. kayıt geçersiz: ${Object.values(errors)[0]}`)
    return { id: entry.id, ...application }
  })
}

export function loadApplications() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return { applications: raw === null ? [] : validateBackup(JSON.parse(raw)), error: '' }
  } catch {
    return { applications: [], error: 'Kayıtlı başvurular okunamadı. Veriler korunuyor; geçerli bir JSON yedeğini onaylayarak geri yükleyebilirsiniz.' }
  }
}
