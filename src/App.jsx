import { useState } from 'react'
import ApplicationForm from './components/ApplicationForm'
import Dialog from './components/Dialog'
import { labelFor, platformOptions, sampleApplications, statusOptions, workModelOptions } from './constants/applications'
import './styles.css'

const dateFormatter = new Intl.DateTimeFormat('tr-TR', { day: '2-digit', month: 'long', year: 'numeric' })

function Status({ value }) {
  return <span className={`status status-${value}`}>{labelFor(statusOptions, value)}</span>
}

function ApplicationActions({ application, onDetail, onEdit, onDelete }) {
  return <div className="row-actions"><button type="button" onClick={() => onDetail(application)}>Detay</button><button type="button" onClick={() => onEdit(application)}>Düzenle</button><button type="button" className="danger-text" onClick={() => onDelete(application)}>Sil</button></div>
}

function ApplicationList({ applications, actions }) {
  return <>
    <div className="table-wrap"><table><thead><tr><th>Şirket / Pozisyon</th><th>Başvuru tarihi</th><th>Durum</th><th>Lokasyon</th><th>Çalışma modeli</th><th className="action-heading">İşlemler</th></tr></thead><tbody>
      {applications.map((application) => <tr key={application.id}><td><strong>{application.company}</strong><span className="subline">{application.position}</span></td><td>{dateFormatter.format(new Date(`${application.applicationDate}T12:00:00`))}</td><td><Status value={application.status} /></td><td>{application.location || '—'}</td><td>{labelFor(workModelOptions, application.workModel)}</td><td><ApplicationActions application={application} {...actions} /></td></tr>)}
    </tbody></table></div>
    <div className="mobile-list">{applications.map((application) => <article className="mobile-item" key={application.id}><div className="mobile-item-top"><div><h3>{application.company}</h3><p>{application.position}</p></div><Status value={application.status} /></div><dl><div><dt>Tarih</dt><dd>{dateFormatter.format(new Date(`${application.applicationDate}T12:00:00`))}</dd></div><div><dt>Lokasyon</dt><dd>{application.location || '—'}</dd></div><div><dt>Çalışma</dt><dd>{labelFor(workModelOptions, application.workModel)}</dd></div></dl><ApplicationActions application={application} {...actions} /></article>)}</div>
  </>
}

function App() {
  const [theme, setTheme] = useState('light')
  const [dialog, setDialog] = useState(null)
  // Bu anahtar yalnızca iki boş durumun görsel incelemesini sağlar.
  const [preview, setPreview] = useState('filled')
  const applications = preview === 'filled' ? sampleApplications : []

  return <div className="app" data-theme={theme}>
    <a className="skip-link" href="#main">Ana içeriğe geç</a>
    <header className="site-header"><div className="shell header-inner"><div className="brand"><span className="brand-mark" aria-hidden="true">H</span><span>HirePath</span></div><div className="header-actions"><button type="button" className="button secondary theme-button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label={`${theme === 'light' ? 'Koyu' : 'Açık'} temaya geç`} aria-pressed={theme === 'dark'}>{theme === 'light' ? 'Koyu tema' : 'Açık tema'}</button><button type="button" className="button primary" onClick={() => setDialog({ type: 'form' })}>+ Yeni Başvuru</button></div></div></header>
    <main id="main" className="shell main-content">
      <div className="page-heading"><div><h1>Başvurularım</h1><p>İş arama sürecinizi tek yerden takip edin.</p></div><span className="stage-label">Tasarım önizlemesi · Aşama 01</span></div>
      <section className="summary" aria-label="Başvuru özeti"><div><span>Toplam Başvuru</span><strong>5</strong></div><div><span>Yanıt Bekleyen</span><strong>2</strong></div><div><span>Mülakat</span><strong>1</strong></div><div><span>Teklif Alınan</span><strong>1</strong></div><div><span>Olumsuz Sonuçlanan</span><strong>1</strong></div></section>
      <section className="applications-section" aria-labelledby="list-heading"><div className="section-heading"><div><h2 id="list-heading">Başvuru listesi</h2><p>Örnek başvurular tasarım incelemesi içindir.</p></div><div className="data-actions"><button type="button" className="button text-button" disabled title="Aşama 02'de etkinleşecek">JSON içe aktar</button><button type="button" className="button text-button" disabled title="Aşama 02'de etkinleşecek">JSON dışa aktar</button></div></div>
        <div className="filters"><label className="field search-field">Şirket veya pozisyon ara<input type="search" placeholder="Örn. React geliştirici" disabled /></label><label className="field">Durum<select disabled><option>Tüm durumlar</option>{statusOptions.map(([key, label]) => <option key={key}>{label}</option>)}</select></label><label className="field">Çalışma modeli<select disabled><option>Tüm modeller</option>{workModelOptions.map(([key, label]) => <option key={key}>{label}</option>)}</select></label><label className="field">Tarihe göre sırala<select disabled><option>En yeni önce</option><option>En eski önce</option></select></label><button type="button" className="button text-button clear-button" disabled>Temizle</button></div>
        <div className="preview-controls" aria-label="Görünüm önizlemesi"><span>Görünüm:</span><button type="button" className={preview === 'filled' ? 'selected' : ''} onClick={() => setPreview('filled')}>Örnek liste</button><button type="button" className={preview === 'empty' ? 'selected' : ''} onClick={() => setPreview('empty')}>Boş liste</button><button type="button" className={preview === 'no-results' ? 'selected' : ''} onClick={() => setPreview('no-results')}>Sonuç yok</button></div>
        {applications.length ? <ApplicationList applications={applications} actions={{ onDetail: (application) => setDialog({ type: 'detail', application }), onEdit: (application) => setDialog({ type: 'form', application }), onDelete: (application) => setDialog({ type: 'delete', application }) }} /> : <div className="empty-state"><h3>{preview === 'empty' ? 'Henüz başvuru yok' : 'Eşleşen başvuru bulunamadı'}</h3><p>{preview === 'empty' ? 'İlk başvurunuzu ekleyerek takibe başlayın.' : 'Arama terimini veya filtreleri değiştirmeyi deneyin.'}</p>{preview === 'empty' && <button type="button" className="button primary" onClick={() => setDialog({ type: 'form' })}>Yeni Başvuru</button>}</div>}
      </section>
    </main>
    <footer className="site-footer"><div className="shell footer-inner"><span>HirePath · Eğitim ve portföy projesi</span><span>GitHub bağlantısı yayınlandığında eklenecek.</span></div></footer>
    {dialog?.type === 'form' && <Dialog title={dialog.application ? 'Başvuruyu düzenle' : 'Yeni başvuru'} onClose={() => setDialog(null)} className="form-dialog"><ApplicationForm application={dialog.application} onClose={() => setDialog(null)} /></Dialog>}
    {dialog?.type === 'detail' && <Dialog title="Başvuru detayı" onClose={() => setDialog(null)}><div className="detail-list"><div><span>Şirket</span><strong>{dialog.application.company}</strong></div><div><span>Pozisyon</span><strong>{dialog.application.position}</strong></div><div><span>Durum</span><Status value={dialog.application.status} /></div><div><span>Başvuru tarihi</span><strong>{dateFormatter.format(new Date(`${dialog.application.applicationDate}T12:00:00`))}</strong></div><div><span>Lokasyon</span><strong>{dialog.application.location || '—'}</strong></div><div><span>Çalışma modeli</span><strong>{labelFor(workModelOptions, dialog.application.workModel)}</strong></div><div><span>Platform</span><strong>{labelFor(platformOptions, dialog.application.platform)}</strong></div><div><span>İlan bağlantısı</span>{dialog.application.jobUrl ? <a href={dialog.application.jobUrl} target="_blank" rel="noreferrer">İlanı aç</a> : <strong>—</strong>}</div><div><span>Notlar</span><strong>{dialog.application.notes || '—'}</strong></div></div><div className="dialog-actions"><button type="button" className="button secondary" onClick={() => setDialog(null)}>Kapat</button></div></Dialog>}
    {dialog?.type === 'delete' && <Dialog title="Başvuru silinsin mi?" onClose={() => setDialog(null)}><p className="delete-copy"><strong>{dialog.application.company}</strong> başvurusu silinecek. Bu işlem geri alınamaz.</p><p className="form-note">Silme işlevi Aşama 02'de etkinleşecek.</p><div className="dialog-actions"><button type="button" className="button secondary" onClick={() => setDialog(null)}>Vazgeç</button><button type="button" className="button danger" disabled>Sil (yakında)</button></div></Dialog>}
  </div>
}

export default App
