import { useEffect, useRef, useState } from 'react'
import ApplicationForm from './components/ApplicationForm'
import Dialog from './components/Dialog'
import { loadApplications, localDate, STORAGE_KEY, validateBackup } from './applicationData'
import { labelFor, platformOptions, statusOptions, workModelOptions } from './constants/options'
import './styles.css'
import './redesign.css'

const dateFormatter = new Intl.DateTimeFormat('tr-TR', { day: '2-digit', month: 'long', year: 'numeric' })
const displayDate = (value) => dateFormatter.format(new Date(`${value}T12:00:00`))
const currentYear = new Date().getFullYear()

function initialTheme() {
  try {
    const stored = localStorage.getItem('hirepath-theme')
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // Depolama kapalıysa sistem tercihiyle devam edilir.
  }
  return 'light'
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
  const [dialogClosing, setDialogClosing] = useState(false)
  const closeTimer = useRef(null)
  const closingRef = useRef(false)
  const [backupError, setBackupError] = useState('')
  const fileRef = useRef(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [workModelFilter, setWorkModelFilter] = useState('')
  const [sortOrder, setSortOrder] = useState('newest')

  useEffect(() => () => clearTimeout(closeTimer.current), [])
  useEffect(() => {
    const frame = requestAnimationFrame(() => document.querySelector('.app')?.classList.add('motion-ready'))
    return () => cancelAnimationFrame(frame)
  }, [])

  function openDialog(next) {
    clearTimeout(closeTimer.current)
    closingRef.current = false
    setDialogClosing(false)
    setDialog(next)
  }

  function closeDialog() {
    if (closingRef.current) return
    closingRef.current = true
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDialog(null)
      closingRef.current = false
      return
    }
    setDialogClosing(true)
    closeTimer.current = setTimeout(() => {
      setDialog(null)
      setDialogClosing(false)
      closingRef.current = false
    }, 180)
  }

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
    if (closingRef.current) return
    const next = applications.some((item) => item.id === application.id)
      ? applications.map((item) => item.id === application.id ? application : item)
      : [...applications, application]
    if (saveApplications(next)) closeDialog()
  }

  function deleteApplication(application) {
    if (closingRef.current) return
    if (saveApplications(applications.filter((item) => item.id !== application.id))) closeDialog()
  }

  const actions = {
    onDetail: (application) => openDialog({ type: 'detail', application }),
    onEdit: (application) => openDialog({ type: 'form', application }),
    onDelete: (application) => openDialog({ type: 'delete', application }),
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
      openDialog({ type: 'import', data })
    } catch (error) {
      setBackupError(`Yedek içe aktarılamadı: ${error instanceof SyntaxError ? 'Dosya geçerli JSON içermiyor.' : error.message}`)
    }
  }

  function importBackup(data) {
    if (closingRef.current) return
    // Yalnızca doğrulanmış ve onaylanmış yedek, okunamayan kayıtların yerini alabilir.
    if (saveApplications(data, true)) {
      clearFilters()
      closeDialog()
      setBackupError('')
    }
  }

  return <div className="app" data-theme={theme}>
    <a className="skip-link" href="#main">Ana içeriğe geç</a>
    <header className="site-header">
      <div className="shell header-inner">
        <div className="brand">
          <img className="brand-mark" src="/logo.svg" alt="" width="40" height="40" /><span>HirePath</span>
        </div>
        <div className="header-actions">
          <button type="button" className="button secondary theme-button" onClick={changeTheme}
            aria-label={`${theme === 'light' ? 'Koyu' : 'Açık'} temaya geç`} aria-pressed={theme === 'dark'}>
            {theme === 'light' ? <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 15.7A8.5 8.5 0 0 1 8.3 4a8.5 8.5 0 1 0 11.7 11.7Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg> : <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>}
          </button>
          <button type="button" className="button primary" onClick={() => openDialog({ type: 'form' })}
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
              onClick={() => openDialog({ type: 'form' })} disabled={Boolean(storageError)}>Yeni Başvuru</button>}
          </div>
        )}
      </section>
    </main>
    <footer className="site-footer"><div className="shell footer-inner">
      <span>© {currentYear} HirePath. Tüm hakları saklıdır.</span>
      <a href="https://github.com/emrecanataman/hirepath" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.71c-2.78.6-3.37-1.18-3.37-1.18-.45-1.15-1.1-1.46-1.1-1.46-.91-.62.07-.61.07-.61 1 .07 1.52 1.03 1.52 1.03.89 1.52 2.33 1.08 2.9.83.09-.64.35-1.08.63-1.33-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02A9.6 9.6 0 0 1 12 6.98c.85 0 1.7.11 2.5.34 1.9-1.29 2.74-1.02 2.74-1.02.55 1.37.2 2.39.1 2.64.64.7 1.02 1.59 1.02 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.91.68 1.84v2.62c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>Kaynak kod</a>
    </div></footer>
    {dialog?.type === 'form' && <Dialog title={dialog.application ? 'Başvuruyu düzenle' : 'Yeni başvuru'}
      onClose={closeDialog} closing={dialogClosing} className="form-dialog">
      {storageError && <p className="app-error" role="alert">{storageError}</p>}
      <ApplicationForm application={dialog.application} onClose={closeDialog} onSave={saveApplication} />
    </Dialog>}
    {dialog?.type === 'detail' && <Dialog title="Başvuru detayı" onClose={closeDialog} closing={dialogClosing}>
      <ApplicationDetail application={dialog.application} />
      <div className="dialog-actions"><button type="button" className="button secondary" onClick={closeDialog}>Kapat</button></div>
    </Dialog>}
    {dialog?.type === 'delete' && <Dialog title="Başvuru silinsin mi?" onClose={closeDialog} closing={dialogClosing}>
      <p className="delete-copy"><strong>{dialog.application.company}</strong> başvurusu silinecek. Bu işlem geri alınamaz.</p>
      {storageError && <p className="app-error" role="alert">{storageError}</p>}
      <div className="dialog-actions">
        <button type="button" className="button secondary" onClick={closeDialog}>Vazgeç</button>
        <button type="button" className="button danger" onClick={() => deleteApplication(dialog.application)}>Sil</button>
      </div>
    </Dialog>}
    {dialog?.type === 'import' && <Dialog title="Yedek geri yüklensin mi?" onClose={closeDialog} closing={dialogClosing}>
      <p className="delete-copy">Tarayıcıdaki mevcut kayıtlı verilerin tamamı, seçilen yedekteki {dialog.data.length} başvuruyla değiştirilecek. Bu işlem okunamayan kayıtları da etkiler.</p>
      {storageError && <p className="app-error" role="alert">{storageError}</p>}
      <div className="dialog-actions">
        <button type="button" className="button secondary" onClick={closeDialog}>Vazgeç</button>
        <button type="button" className="button primary" onClick={() => importBackup(dialog.data)}>Yedeği geri yükle</button>
      </div>
    </Dialog>}
  </div>
}

export default App
