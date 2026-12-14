import { useEffect, useRef } from 'react'
import OrderForm from './OrderForm.jsx'

export default function OrderDialog({ open, onClose, gameId }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog className="order-dialog" aria-labelledby="dialog-title" ref={ref} onClose={onClose}>
      <div className="section-heading">
        <h2 id="dialog-title">Заявка на игру</h2>
        <button type="button" className="dialog-close" aria-label="Закрыть окно заявки" onClick={onClose}>
          <span aria-hidden="true">×</span>
        </button>
      </div>
      <OrderForm key={gameId} idPrefix="dialog" gameId={gameId} className="order-form" />
    </dialog>
  )
}
