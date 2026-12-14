import { useEffect, useRef, useState } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage.js'

function Bubble({ children, visitor = false, reply = false }) {
  const className = ['chat-message', visitor && 'from-visitor', reply && 'chat-reply'].filter(Boolean).join(' ')
  return <p className={className}>{children}</p>
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [stored, setMessages] = useLocalStorage('tableworld-chat', [], 'sessionStorage')
  const [draft, setDraft] = useState('')
  const launchRef = useRef(null)
  const logRef = useRef(null)
  const inputRef = useRef(null)
  const messages = Array.isArray(stored) ? stored.filter(text => typeof text === 'string') : []

  useEffect(() => {
    if (open) inputRef.current.focus()
  }, [open])

  useEffect(() => {
    if (open) logRef.current.scrollTop = logRef.current.scrollHeight
  }, [open, messages.length])

  function close() {
    setOpen(false)
    launchRef.current.focus()
  }

  function send(event) {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    setMessages([...messages, text])
    setDraft('')
  }

  return (
    <>
      <button
        className="chat-launch"
        type="button"
        ref={launchRef}
        aria-expanded={open}
        aria-controls="consultant-chat"
        onClick={() => (open ? close() : setOpen(true))}
      >
        Чат с консультантом
      </button>
      <section
        className="chat-widget"
        id="consultant-chat"
        aria-labelledby="chat-title"
        hidden={!open}
        onKeyDown={event => event.key === 'Escape' && close()}
      >
        <div className="chat-heading">
          <h2 id="chat-title">Консультант TableWorld</h2>
          <button className="chat-close" type="button" aria-label="Закрыть чат" onClick={close}>
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className="chat-log" role="log" aria-label="Сообщения" tabIndex={0} ref={logRef}>
          <Bubble>Здравствуйте! Чем можем помочь?</Bubble>
          {messages.map((text, index) => <Bubble key={index} visitor>{text}</Bubble>)}
          {messages.length > 0 && <Bubble reply>Консультант скоро ответит.</Bubble>}
        </div>
        <form className="chat-form" onSubmit={send}>
          <label className="sr-only" htmlFor="chat-message">Сообщение</label>
          <input
            id="chat-message"
            name="message"
            placeholder="Ваш вопрос"
            autoComplete="off"
            maxLength={1000}
            required
            ref={inputRef}
            value={draft}
            onChange={event => setDraft(event.target.value)}
          />
          <button className="button" type="submit">Отправить</button>
        </form>
      </section>
    </>
  )
}
