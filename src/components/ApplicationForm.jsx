import { platformOptions, statusOptions, workModelOptions } from '../constants/applications'

const inputFields = [
  ['company', 'Şirket adı', 'text', true], ['position', 'Pozisyon adı', 'text', true],
  ['applicationDate', 'Başvuru tarihi', 'date', true], ['location', 'Lokasyon', 'text', false],
  ['jobUrl', 'İlan bağlantısı', 'url', false],
]

function SelectField({ name, label, options, value }) {
  return <label className="field">{label}<select name={name} defaultValue={value || options[0][0]}>{options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select></label>
}

// Form bu aşamada sadece alanların ve durumlarının tasarımını gösterir.
export default function ApplicationForm({ application, onClose }) {
  return <form onSubmit={(event) => event.preventDefault()}>
    <p className="form-note">* Zorunlu alanlar. Kaydetme işlevi Aşama 02'de etkinleşecek.</p>
    <div className="form-grid">
      {inputFields.slice(0, 3).map(([name, label, type, required]) => <label className="field" key={name}>{label} {required && <span aria-hidden="true">*</span>}<input name={name} type={type} required={required} defaultValue={application?.[name] || ''} /></label>)}
      <SelectField name="status" label="Başvuru durumu *" options={statusOptions} value={application?.status} />
      {inputFields.slice(3, 4).map(([name, label, type]) => <label className="field" key={name}>{label}<input name={name} type={type} defaultValue={application?.[name] || ''} /></label>)}
      <SelectField name="workModel" label="Çalışma modeli" options={workModelOptions} value={application?.workModel} />
      <SelectField name="platform" label="Başvuru platformu" options={platformOptions} value={application?.platform} />
      {inputFields.slice(4).map(([name, label, type]) => <label className="field" key={name}>{label}<input name={name} type={type} defaultValue={application?.[name] || ''} placeholder="https://" /></label>)}
      <label className="field full">Notlar<textarea name="notes" rows="4" defaultValue={application?.notes || ''} placeholder="Görüşme veya başvuru hakkında notlar" /></label>
    </div>
    <div className="dialog-actions"><button type="button" className="button secondary" onClick={onClose}>İptal</button><button type="submit" className="button primary" disabled title="Kaydetme Aşama 02'de etkinleşecek">Kaydet (yakında)</button></div>
  </form>
}
