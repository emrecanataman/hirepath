import { useState } from 'react'
import { localDate, validateApplication } from '../applicationData'
import { platformOptions, statusOptions, workModelOptions } from '../constants/options'

const initialValues = {
  company: '', position: '', applicationDate: '', status: 'applied', location: '',
  workModel: 'unspecified', platform: 'unspecified', jobUrl: '', notes: '',
}

function Field({ name, label, required, error, children }) {
  return <div className="field">
    <label htmlFor={name} className="field-label">{label}{required && <span className="required" aria-hidden="true"> *</span>}</label>
    {children}
    {error && <span className="field-error" id={`${name}-error`} role="alert">{error}</span>}
  </div>
}

function SelectField({ name, label, options, value, error, onChange, required = false }) {
  return <Field name={name} label={label} required={required} error={error}>
    <select id={name} name={name} value={value} onChange={onChange} required={required} aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : undefined}>
      {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  </Field>
}

export default function ApplicationForm({ application, onClose, onSave }) {
  const [values, setValues] = useState({ ...initialValues, applicationDate: localDate(), ...application })
  const [errors, setErrors] = useState({})

  function change(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  function submit(event) {
    event.preventDefault()
    const result = validateApplication(values)
    setErrors(result.errors)
    if (Object.keys(result.errors).length) {
      document.getElementById(Object.keys(result.errors)[0])?.focus()
      return
    }
    onSave({ id: application?.id || crypto.randomUUID(), ...result.application })
  }

  return <form className="application-form" onSubmit={submit} noValidate>
    <div className="form-scroll">
      <p className="form-note">* Zorunlu alanlar</p>
      <div className="form-grid">
        <Field name="company" label="Şirket adı" required error={errors.company}>
          <input id="company" name="company" value={values.company} onChange={change} required aria-invalid={Boolean(errors.company)} aria-describedby={errors.company ? 'company-error' : undefined} />
        </Field>
        <Field name="position" label="Pozisyon adı" required error={errors.position}>
          <input id="position" name="position" value={values.position} onChange={change} required aria-invalid={Boolean(errors.position)} aria-describedby={errors.position ? 'position-error' : undefined} />
        </Field>
        <Field name="applicationDate" label="Başvuru tarihi" required error={errors.applicationDate}>
          <input id="applicationDate" name="applicationDate" type="date" value={values.applicationDate} onChange={change} required aria-invalid={Boolean(errors.applicationDate)} aria-describedby={errors.applicationDate ? 'applicationDate-error' : undefined} />
        </Field>
        <SelectField name="status" label="Başvuru durumu" required options={statusOptions} value={values.status} error={errors.status} onChange={change} />
        <Field name="location" label="Lokasyon" error={errors.location}>
          <input id="location" name="location" value={values.location} onChange={change} />
        </Field>
        <SelectField name="workModel" label="Çalışma modeli" options={workModelOptions} value={values.workModel} error={errors.workModel} onChange={change} />
        <SelectField name="platform" label="Başvuru platformu" options={platformOptions} value={values.platform} error={errors.platform} onChange={change} />
        <Field name="jobUrl" label="İlan bağlantısı" error={errors.jobUrl}>
          <input id="jobUrl" name="jobUrl" type="url" value={values.jobUrl} onChange={change} placeholder="https://" aria-invalid={Boolean(errors.jobUrl)} aria-describedby={errors.jobUrl ? 'jobUrl-error' : undefined} />
        </Field>
        <div className="full"><Field name="notes" label="Notlar" error={errors.notes}>
          <textarea id="notes" name="notes" rows="4" value={values.notes} onChange={change} placeholder="Görüşme veya başvuru hakkında notlar" />
        </Field></div>
      </div>
    </div>
    <div className="dialog-actions form-actions"><button type="button" className="button secondary" onClick={onClose}>İptal</button><button type="submit" className="button primary">Kaydet</button></div>
  </form>
}
