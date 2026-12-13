import { useState, type FormEvent } from 'react'
import { ArrowUpRight, Send } from 'lucide-react'

const address = 'basavaraj.yh.official@gmail.com'
const service = import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim()
const template = import.meta.env.VITE_EMAILJS_TEMPLATE_ID?.trim()
const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim()
const direct = Boolean(service && template && publicKey)

type Result = 'idle' | 'sending' | 'sent' | 'failed' | 'draft'

export function ContactForm() {
  const [result, setResult] = useState<Result>('idle')
  const sending = result === 'sending'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return
    const form = event.currentTarget
    const data = new FormData(form)
    if (data.get('website')) return
    const name = String(data.get('name')).trim()
    const email = String(data.get('email')).trim()
    const message = String(data.get('message')).trim()
    const title = 'Portfolio enquiry from ' + name

    if (!direct) {
      const subject = encodeURIComponent(title)
      const body = encodeURIComponent(message + '\n\n' + name + '\n' + email)
      setResult('draft')
      window.location.href = 'mailto:' + address + '?subject=' + subject + '&body=' + body
      return
    }
    setResult('sending')
    try {
      // Show the submission time in Bengaluru even when a visitor is overseas.
      const time = new Intl.DateTimeFormat('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Asia/Kolkata',
      }).format(new Date())
      const { send } = await import('@emailjs/browser')
      await send(
        service,
        template,
        { name, email, reply_to: email, message, title, time: time + ' IST' },
        { publicKey, limitRate: { throttle: 1000 } },
      )
      form.reset()
      setResult('sent')
    } catch {
      setResult('failed')
    }
  }

  return (
    <form
      method="post"
      aria-label="Contact Basavaraj"
      className="message-form"
      onSubmit={submit}
      onInput={(event) => {
        if (!sending) setResult('idle')
        const field = event.target as HTMLInputElement | HTMLTextAreaElement
        field.setCustomValidity(
          field.required && field.value && !field.value.trim() ? 'Enter more than just spaces.' : '',
        )
      }}
    >
      <label>
        Your name
        <input name="name" autoComplete="name" maxLength={100} required readOnly={sending} />
      </label>
      <label>
        Your email
        <input
          type="email"
          name="email"
          autoComplete="email"
          maxLength={254}
          required
          readOnly={sending}
        />
      </label>
      <label className="wide">
        Message
        <textarea name="message" rows={4} required maxLength={3000} readOnly={sending} />
      </label>
      <input hidden name="website" autoComplete="off" tabIndex={-1} />
      <div className="wide send-row">
        <button type="submit" disabled={sending}>
          {direct ? (
            <>
              {sending ? 'Sending…' : 'Send message'} <Send size={17} />
            </>
          ) : (
            <>
              Open email app <ArrowUpRight size={18} />
            </>
          )}
        </button>
        <a href={'mailto:' + address}>{address}</a>
      </div>
      <div className="wide form-status" role="status" aria-live="polite">
        {result === 'sent' && 'Thanks for reaching out. Your message was sent.'}
        {result === 'failed' && 'Your message could not be sent. Please try again or email me directly.'}
        {result === 'draft' &&
          'Finish sending in your email app. If it didn’t open, use the email address above.'}
      </div>
    </form>
  )
}
