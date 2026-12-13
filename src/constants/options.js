export const statusOptions = [
  ['applied', 'Başvuru Yapıldı'],
  ['reviewing', 'İnceleniyor'],
  ['interview', 'Mülakat'],
  ['offer', 'Teklif Alındı'],
  ['rejected', 'Olumsuz Sonuçlandı'],
  ['withdrawn', 'Başvuru Geri Çekildi'],
]

export const workModelOptions = [
  ['unspecified', 'Belirtilmemiş'],
  ['office', 'Ofisten'],
  ['remote', 'Uzaktan'],
  ['hybrid', 'Hibrit'],
]

export const platformOptions = [
  ['unspecified', 'Belirtilmemiş'],
  ['linkedin', 'LinkedIn'],
  ['kariyer', 'Kariyer.net'],
  ['indeed', 'Indeed'],
  ['iskur', 'İŞKUR'],
  ['eleman', 'Eleman.net'],
  ['company', 'Şirket Web Sitesi'],
  ['email', 'E-posta'],
  ['other', 'Diğer'],
]

export const labelFor = (options, value) =>
  options.find(([key]) => key === value)?.[1] || '—'
