import { useRef, useState } from 'react'
import ApplicationForm from './components/ApplicationForm'
import Dialog from './components/Dialog'
import { loadApplications, localDate, STORAGE_KEY, validateBackup } from './applicationData'
import { labelFor, platformOptions, statusOptions, workModelOptions } from './constants/options'
import './styles.css'

const dateFormatter = new Intl.DateTimeFormat('tr-TR', { day: '2-digit', month: 'long', year: 'numeric' })
const displayDate = (value) => dateFormatter.format(new Date(`${value}T12:00:00`))

function initialTheme() {
  try {
    const stored = localStorage.getItem('hirepath-theme')
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // Depolama kapalıysa sistem tercihiyle devam edilir.
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function Status({ value }) {
  return <span className={`status status-${value}`}>{labelFor(statusOptions, value)}</span>
}

function ApplicationActions({ application, onDetail, onEdit, onDelete }) {
  return <div className="row-actions">
    <button type="button" onClick={() => onDetail(application)}>Detay</button>
    <button type="button" onClick={() => onEdit(application)}>Düzenle</button>
    <button type="button" className="danger-text" onClick={() => onDelete(application)}>Sil</button>
  </div>
}

function ApplicationList({ applications, actions }) {
  return <>
    <div className="table-wrap">
      <table>
        <thead><tr><th>Şirket / Pozisyon</th><th>Başvuru tarihi</th><th>Durum</th><th>Lokasyon</th><th>Çalışma modeli</th><th className="action-heading">İşlemler</th></tr></thead>
        <tbody>{applications.map((application) => <tr key={application.id}>
          <td><strong>{application.company}</strong><span className="subline">{application.position}</span></td>
          <td>{displayDate(application.applicationDate)}</td>
          <td><Status value={application.status} /></td>
          <td>{application.location || '—'}</td>
          <td>{labelFor(workModelOptions, application.workModel)}</td>
          <td><ApplicationActions application={application} {...actions} /></td>
        </tr>)}</tbody>
      </table>
    </div>
    <div className="mobile-list">{applications.map((application) => <article className="mobile-item" key={application.id}>
      <div className="mobile-item-top"><div><h3>{application.company}</h3><p>{application.position}</p></div><Status value={application.status} /></div>
      <dl><div><dt>Tarih</dt><dd>{displayDate(application.applicationDate)}</dd></div><div><dt>Lokasyon</dt><dd>{application.location || '—'}</dd></div><div><dt>Çalışma</dt><dd>{labelFor(workModelOptions, application.workModel)}</dd></div></dl>
      <ApplicationActions application={application} {...actions} />
    </article>)}</div>
  </>
}

function ApplicationDetail({ application }) {
  const details = [
    ['Şirket', application.company], ['Pozisyon', application.position],
    ['Durum', <Status key="status" value={application.status} />],
    ['Başvuru tarihi', displayDate(application.applicationDate)],
    ['Lokasyon', application.location || '—'],
    ['Çalışma modeli', labelFor(workModelOptions, application.workModel)],
    ['Platform', labelFor(platformOptions, application.platform)],
    ['İlan bağlantısı', application.jobUrl ? <a href={application.jobUrl} target="_blank" rel="noopener noreferrer">İlanı aç</a> : '—'],
    ['Notlar', application.notes || '—'],
  ]
  return <div className="detail-list">{details.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
}

function App() {
  // Hatalı kaydı boş listeyle ezmemek için yükleme sonucunu ayrı tutuyoruz.
  const [initial] = useState(loadApplications)
  const [applications, setApplications] = useState(initial.applications)
  const [storageError, setStorageError] = useState(initial.error)
  const [theme, setTheme] = useState(initialTheme)
  const [dialog, setDialog] = useState(null)
  const [backupError, setBackupError] = useState('')
  const fileRef = useRef(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [workModelFilter, setWorkModelFilter] = useState('')
  const [sortOrder, setSortOrder] = useState('newest')

  function saveApplications(next, isRecovery = false) {
    if (storageError && !isRecovery) return false
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      setApplications(next)
      setStorageError('')
      return true
    } catch {
      setStorageError('Değişiklik kaydedilemedi. Tarayıcı depolama alanını kontrol edin.')
      return false
    }
  }

  function saveApplication(application) {
    const next = applications.some((item) => item.id === application.id)
      ? applications.map((item) => item.id === application.id ? application : item)
      : [...applications, application]
    if (saveApplications(next)) setDialog(null)
  }

  function deleteApplication(application) {
    if (saveApplications(applications.filter((item) => item.id !== application.id))) setDialog(null)
  }

  const actions = {
    onDetail: (application) => setDialog({ type: 'detail', application }),
    onEdit: (application) => setDialog({ type: 'form', application }),
    onDelete: (application) => setDialog({ type: 'delete', application }),
  }

  // Özet tüm kayıtlardan hesaplanır; filtreler yalnızca görünür listeyi etkiler.
  const stats = {
    total: applications.length,
    waiting: applications.filter(({ status }) => status === 'applied' || status === 'reviewing').length,
    interview: applications.filter(({ status }) => status === 'interview').length,
    offer: applications.filter(({ status }) => status === 'offer').length,
    rejected: applications.filter(({ status }) => status === 'rejected').length,
  }
  const query = search.trim().toLocaleLowerCase('tr-TR')
  const visibleApplications = applications
    .filter((application) => (
      (!query || `${application.company} ${application.position}`.toLocaleLowerCase('tr-TR').includes(query)) &&
      (!statusFilter || application.status === statusFilter) &&
      (!workModelFilter || application.workModel === workModelFilter)
    ))
    .sort((a, b) => sortOrder === 'newest'
      ? b.applicationDate.localeCompare(a.applicationDate)
      : a.applicationDate.localeCompare(b.applicationDate))

  function clearFilters() {
    setSearch('')
    setStatusFilter('')
    setWorkModelFilter('')
    setSortOrder('newest')
  }

  function changeTheme() {
    const next = theme === 'light' ? 'dark' : 'light'
    setTheme(next)
    try {
      localStorage.setItem('hirepath-theme', next)
    } catch {
      setBackupError('Tema tercihi kaydedilemedi; sonraki açılışta sistem teması kullanılacak.')
    }
  }

  // Dışa aktarma her zaman filtrelenmemiş kayıtları içerir.
  function exportBackup() {
    const blob = new Blob([JSON.stringify(applications, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `hirepath-backup-${localDate()}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function selectBackup(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setBackupError('')
    try {
      let content
      try {
        content = await file.text()
      } catch {
        throw new Error('Dosya okunamadı.')
      }
      const data = validateBackup(JSON.parse(content))
      setDialog({ type: 'import', data })
    } catch (error) {
      setBackupError(`Yedek içe aktarılamadı: ${error instanceof SyntaxError ? 'Dosya geçerli JSON içermiyor.' : error.message}`)
    }
  }

  function importBackup(data) {
    // Yalnızca doğrulanmış ve onaylanmış yedek, okunamayan kayıtların yerini alabilir.
    if (saveApplications(data, true)) {
      clearFilters()
      setDialog(null)
      setBackupError('')
    }
  }

  return <div className="app" data-theme={theme}>
    <a className="skip-link" href="#main">Ana içeriğe geç</a>
    <header className="site-header">
      <div className="shell header-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">H</span><span>HirePath</span>
        </div>
        <div className="header-actions">
          <button type="button" className="button secondary theme-button" onClick={changeTheme}
            aria-label={`${theme === 'light' ? 'Koyu' : 'Açık'} temaya geç`} aria-pressed={theme === 'dark'}>
            {theme === 'light' ? 'Koyu tema' : 'Açık tema'}
          </button>
          <button type="button" className="button primary" onClick={() => setDialog({ type: 'form' })}
            disabled={Boolean(storageError)}>+ Yeni Başvuru</button>
        </div>
      </div>
    </header>
    <main id="main" className="shell main-content">
      <div className="page-heading">
        <div><h1>Başvurularım</h1><p>İş arama sürecinizi tek yerden takip edin.</p></div>
      </div>
      {storageError && <p className="app-error" role="alert">{storageError}</p>}
      {backupError && <p className="app-error" role="alert">{backupError}</p>}
      <section className="summary" aria-label="Başvuru özeti">
        <div><span>Toplam Başvuru</span><strong>{stats.total}</strong></div>
        <div><span>Yanıt Bekleyen</span><strong>{stats.waiting}</strong></div>
        <div><span>Mülakat</span><strong>{stats.interview}</strong></div>
        <div><span>Teklif Alınan</span><strong>{stats.offer}</strong></div>
        <div><span>Olumsuz Sonuçlanan</span><strong>{stats.rejected}</strong></div>
      </section>
      <section className="applications-section" aria-labelledby="list-heading">
        <div className="section-heading">
          <h2 id="list-heading">Başvuru listesi</h2>
          <div className="data-actions">
            <input ref={fileRef} type="file" accept=".json,application/json" className="visually-hidden"
              onChange={selectBackup} aria-label="JSON yedek dosyası seç" />
            <button type="button" className="button text-button" onClick={() => fileRef.current?.click()}>JSON içe aktar</button>
            <button type="button" className="button text-button" onClick={exportBackup}
              disabled={Boolean(storageError)}>JSON dışa aktar</button>
          </div>
        </div>
        <div className="filters">
          <label className="field search-field">Şirket veya pozisyon ara
            <input type="search" placeholder="Örn. React geliştirici" value={search}
              onChange={(event) => setSearch(event.target.value)} />
          </label>
          <label className="field">Durum
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="">Tüm durumlar</option>
              {statusOptions.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </label>
          <label className="field">Çalışma modeli
            <select value={workModelFilter} onChange={(event) => setWorkModelFilter(event.target.value)}>
              <option value="">Tüm modeller</option>
              {workModelOptions.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </label>
          <label className="field">Tarihe göre sırala
            <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
              <option value="newest">En yeni önce</option><option value="oldest">En eski önce</option>
            </select>
          </label>
          <button type="button" className="button text-button clear-button" onClick={clearFilters}>Temizle</button>
        </div>
        {visibleApplications.length ? (
          <ApplicationList applications={visibleApplications} actions={actions} />
        ) : (
          <div className="empty-state">
            <h3>{applications.length ? 'Eşleşen başvuru bulunamadı' : 'Henüz başvuru yok'}</h3>
            <p>{applications.length ? 'Arama terimini veya filtreleri değiştirmeyi deneyin.' : 'İlk başvurunuzu ekleyerek takibe başlayın.'}</p>
            {!applications.length && <button type="button" className="button primary"
              onClick={() => setDialog({ type: 'form' })} disabled={Boolean(storageError)}>Yeni Başvuru</button>}
          </div>
        )}
      </section>
    </main>
    <footer className="site-footer"><div className="shell footer-inner">
      <span>HirePath · Eğitim ve portföy projesi</span>
      <a href="https://github.com/emrecanataman/hirepath" target="_blank" rel="noopener noreferrer">GitHub deposu</a>
    </div></footer>
    {dialog?.type === 'form' && <Dialog title={dialog.application ? 'Başvuruyu düzenle' : 'Yeni başvuru'}
      onClose={() => setDialog(null)} className="form-dialog">
      {storageError && <p className="app-error" role="alert">{storageError}</p>}
      <ApplicationForm application={dialog.application} onClose={() => setDialog(null)} onSave={saveApplication} />
    </Dialog>}
    {dialog?.type === 'detail' && <Dialog title="Başvuru detayı" onClose={() => setDialog(null)}>
      <ApplicationDetail application={dialog.application} />
      <div className="dialog-actions"><button type="button" className="button secondary" onClick={() => setDialog(null)}>Kapat</button></div>
    </Dialog>}
    {dialog?.type === 'delete' && <Dialog title="Başvuru silinsin mi?" onClose={() => setDialog(null)}>
      <p className="delete-copy"><strong>{dialog.application.company}</strong> başvurusu silinecek. Bu işlem geri alınamaz.</p>
      {storageError && <p className="app-error" role="alert">{storageError}</p>}
      <div className="dialog-actions">
        <button type="button" className="button secondary" onClick={() => setDialog(null)}>Vazgeç</button>
        <button type="button" className="button danger" onClick={() => deleteApplication(dialog.application)}>Sil</button>
      </div>
    </Dialog>}
    {dialog?.type === 'import' && <Dialog title="Yedek geri yüklensin mi?" onClose={() => setDialog(null)}>
      <p className="delete-copy">Tarayıcıdaki mevcut kayıtlı verilerin tamamı, seçilen yedekteki {dialog.data.length} başvuruyla değiştirilecek. Bu işlem okunamayan kayıtları da etkiler.</p>
      {storageError && <p className="app-error" role="alert">{storageError}</p>}
      <div className="dialog-actions">
        <button type="button" className="button secondary" onClick={() => setDialog(null)}>Vazgeç</button>
        <button type="button" className="button primary" onClick={() => importBackup(dialog.data)}>Yedeği geri yükle</button>
      </div>
    </Dialog>}
  </div>
}

export default App
