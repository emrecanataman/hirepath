import { useEffect, useRef } from 'react'

// Yerel dialog elemanı odağı içeride tutar ve Escape ile kapanır.
export default function Dialog({ title, onClose, closing = false, children, className = '' }) {
  const dialogRef = useRef(null)
  const openerRef = useRef(document.activeElement)

  useEffect(() => {
    const dialog = dialogRef.current
    const opener = openerRef.current
    dialog.showModal()
    return () => {
      dialog.close()
      opener?.focus()
    }
  }, [])

  return <dialog ref={dialogRef} className={`dialog ${className}${closing ? ' is-closing' : ''}`}
    onCancel={(event) => { event.preventDefault(); onClose() }}
    onClick={(event) => { if (event.target === dialogRef.current) onClose() }} aria-labelledby="dialog-title">
    <div className="dialog-content">
      <div className="dialog-heading"><h2 id="dialog-title">{title}</h2><button type="button" className="icon-button" onClick={onClose} aria-label="Pencereyi kapat">×</button></div>
      {children}
    </div>
  </dialog>
}
