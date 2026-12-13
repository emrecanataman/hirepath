// Arayüz incelemesi için kurgusal veriler; kalıcı kayıtlar Aşama 02'de eklenecek.
export const sampleApplications = [
  { id: '1', company: 'Mavi Yazılım', position: 'Frontend Geliştirici', applicationDate: '2026-12-08', status: 'interview', location: 'İstanbul', workModel: 'hybrid', platform: 'linkedin', jobUrl: 'https://example.com/ilan/1', notes: 'Teknik görüşme için hazırlık yapılacak.' },
  { id: '2', company: 'Kuzey Teknoloji', position: 'React Geliştirici', applicationDate: '2026-12-03', status: 'reviewing', location: 'Ankara', workModel: 'remote', platform: 'company', jobUrl: '', notes: '' },
  { id: '3', company: 'Pera Dijital', position: 'UI Geliştirici', applicationDate: '2026-11-28', status: 'applied', location: 'İzmir', workModel: 'office', platform: 'kariyer', jobUrl: '', notes: '' },
  { id: '4', company: 'Atlas Ürün', position: 'Web Geliştirici', applicationDate: '2026-11-20', status: 'offer', location: 'İstanbul', workModel: 'hybrid', platform: 'indeed', jobUrl: '', notes: 'Teklif detayları bekleniyor.' },
  { id: '5', company: 'Rota Medya', position: 'Frontend Geliştirici', applicationDate: '2026-11-14', status: 'rejected', location: 'Bursa', workModel: 'remote', platform: 'email', jobUrl: '', notes: '' },
]

export const statusOptions = [
  ['applied', 'Başvuru Yapıldı'], ['reviewing', 'İnceleniyor'], ['interview', 'Mülakat'],
  ['offer', 'Teklif Alındı'], ['rejected', 'Olumsuz Sonuçlandı'], ['withdrawn', 'Başvuru Geri Çekildi'],
]
export const workModelOptions = [['office', 'Ofisten'], ['remote', 'Uzaktan'], ['hybrid', 'Hibrit'], ['unspecified', 'Belirtilmemiş']]
export const platformOptions = [['linkedin', 'LinkedIn'], ['kariyer', 'Kariyer.net'], ['indeed', 'Indeed'], ['iskur', 'İŞKUR'], ['eleman', 'Eleman.net'], ['company', 'Şirket Web Sitesi'], ['email', 'E-posta'], ['other', 'Diğer']]

export const labelFor = (options, value) => options.find(([key]) => key === value)?.[1] || '—'
