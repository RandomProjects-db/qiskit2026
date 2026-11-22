'use client'

import { useState } from 'react'

type Step = 'survey' | 'loading' | 'done' | 'no_cert' | 'error'

const CARD = 'rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md'
const INPUT =
  'mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-cream placeholder-cream/30 outline-none transition-colors focus:border-[#FF006B] focus:ring-1 focus:ring-[#FF006B]/50 text-sm'
const LABEL = 'block text-sm font-medium text-cream/85 mb-1'
const RADIO_ROW = 'flex flex-wrap gap-2 mt-1'
const CHIP = (active: boolean) =>
  `cursor-pointer rounded-full border px-3 py-1 text-sm transition-colors ${
    active
      ? 'border-[#FF006B] bg-[#FF006B]/15 text-cream'
      : 'border-white/15 bg-white/5 text-cream/70 hover:border-white/30'
  }`

function RadioChips({
  name,
  options,
  value,
  onChange,
}: {
  name: string
  options: { label: string; value: string }[]
  value: string
  onChange: (v: string) => void
}) {
  return (
    <div className={RADIO_ROW}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={CHIP(value === o.value)}
          aria-pressed={value === o.value}
          name={name}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function MultiChips({
  name,
  options,
  values,
  max,
  onChange,
}: {
  name: string
  options: { label: string; value: string }[]
  values: string[]
  max?: number
  onChange: (v: string[]) => void
}) {
  const toggle = (v: string) => {
    if (values.includes(v)) {
      onChange(values.filter((x) => x !== v))
    } else if (!max || values.length < max) {
      onChange([...values, v])
    }
  }
  return (
    <div className={RADIO_ROW}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => toggle(o.value)}
          className={CHIP(values.includes(o.value))}
          aria-pressed={values.includes(o.value)}
          name={name}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function LikertRow({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (v: number) => void
}) {
  return (
    <div className="mt-4">
      <p className="text-sm text-cream/85">{label}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="shrink-0 text-xs text-cream/50">Strongly disagree</span>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`flex size-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold transition-colors ${
              value === n
                ? 'border-[#FF006B] bg-[#FF006B]/20 text-cream'
                : 'border-white/15 bg-white/5 text-cream/60 hover:border-white/30'
            }`}
          >
            {n}
          </button>
        ))}
        <span className="shrink-0 text-xs text-cream/50">Strongly agree</span>
      </div>
    </div>
  )
}

type Form = {
  email: string
  attendance_format: string
  days_attended: string[]
  level: string
  institution: string
  prior_experience: string
  prior_hardware: string
  event_hardware: string
  outcome_concepts: number
  outcome_qiskit: number
  outcome_interest: number
  hackathon_participated: string
  hackathon_usefulness: number
  useful_sessions: string[]
  nps: number
  improvement: string
  quote_ok: string
  contact_ok: string
  contact_email: string
}

const EMPTY: Form = {
  email: '',
  attendance_format: '',
  days_attended: [],
  level: '',
  institution: '',
  prior_experience: '',
  prior_hardware: '',
  event_hardware: '',
  outcome_concepts: 0,
  outcome_qiskit: 0,
  outcome_interest: 0,
  hackathon_participated: '',
  hackathon_usefulness: 0,
  useful_sessions: [],
  nps: -1,
  improvement: '',
  quote_ok: '',
  contact_ok: '',
  contact_email: '',
}

export default function CertificatePage() {
  const [form, setForm] = useState<Form>(EMPTY)
  const [step, setStep] = useState<Step>('survey')
  const [certUrl, setCertUrl] = useState('')
  const [certName, setCertName] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const set = <K extends keyof Form>(key: K, val: Form[K]) =>
    setForm((f) => ({ ...f, [key]: val }))

  const required = [
    form.email,
    form.attendance_format,
    form.days_attended.length > 0,
    form.level,
    form.prior_experience,
    form.prior_hardware,
    form.event_hardware,
    form.outcome_concepts > 0,
    form.outcome_qiskit > 0,
    form.outcome_interest > 0,
    form.hackathon_participated,
    form.useful_sessions.length > 0,
    form.nps >= 0,
    form.quote_ok,
    form.contact_ok,
  ].every(Boolean)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!required) return
    setStep('loading')
    try {
      const payload = {
        ...form,
        hackathon_participated: form.hackathon_participated === 'yes',
        hackathon_usefulness: form.hackathon_participated === 'yes' ? form.hackathon_usefulness || null : null,
        quote_ok: form.quote_ok === 'yes',
        contact_ok: form.contact_ok === 'yes',
        contact_email: form.contact_ok === 'yes' ? form.contact_email : null,
        nps: form.nps,
      }
      const res = await fetch('/api/certificate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!res.ok) {
        if (json.error === 'no_cert') {
          setErrorMsg(json.message)
          setStep('no_cert')
        } else {
          setErrorMsg(json.message || 'Something went wrong.')
          setStep('error')
        }
        return
      }
      setCertUrl(json.url)
      setCertName(json.name)
      setStep('done')
    } catch {
      setErrorMsg('Network error. Please try again.')
      setStep('error')
    }
  }

  if (step === 'loading') {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <div className="text-center">
          <div className="mx-auto size-12 animate-spin rounded-full border-4 border-[#FF006B]/20 border-t-[#FF006B]" />
          <p className="mt-4 text-cream/70">Submitting your response…</p>
        </div>
      </main>
    )
  }

  if (step === 'done') {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-16">
        <div className={`${CARD} mx-auto max-w-lg p-8 text-center`}>
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-500/20 text-4xl">
            🎓
          </div>
          <h1 className="mt-6 font-display text-2xl font-bold text-cream">
            Thank you, {certName.split(' ')[0]}!
          </h1>
          <p className="mt-3 text-cream/75">
            Your survey has been submitted. Your certificate is ready to download. The link
            expires in one hour.
          </p>
          <a
            href={certUrl}
            download
            className="mt-8 inline-flex min-h-11 items-center rounded-full bg-[#FDB927] px-8 py-3 font-semibold text-[#060914] transition-transform hover:scale-[1.03]"
          >
            Download certificate
          </a>
        </div>
      </main>
    )
  }

  if (step === 'no_cert') {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-16">
        <div className={`${CARD} mx-auto max-w-lg p-8 text-center`}>
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-amber-500/20 text-4xl">
            📧
          </div>
          <h1 className="mt-6 font-display text-2xl font-bold text-cream">
            Survey submitted
          </h1>
          <p className="mt-3 text-cream/75">{errorMsg}</p>
        </div>
      </main>
    )
  }

  if (step === 'error') {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-16">
        <div className={`${CARD} mx-auto max-w-lg p-8 text-center`}>
          <p className="text-red-400">{errorMsg}</p>
          <button
            onClick={() => setStep('survey')}
            className="mt-4 rounded-full border border-white/20 px-6 py-2 text-sm text-cream hover:border-white/40"
          >
            Try again
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen px-4 py-16 md:px-6 md:py-24">
      <div className="mx-auto max-w-2xl">
        <div className="text-center">
          <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-[#FF006B]">
            Qiskit Fall Fest 2026
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold text-cream sm:text-4xl">
            Post-event survey
          </h1>
          <p className="mt-4 text-cream/70">
            Complete the survey to download your certificate of participation. Takes about 3 minutes.
          </p>
        </div>

        <form onSubmit={submit} className="mt-10 space-y-10">
          {/* About you */}
          <section className={`${CARD} p-6 md:p-8`}>
            <h2 className="font-display text-lg font-bold text-cream">About you</h2>

            <div className="mt-5">
              <label htmlFor="email" className={LABEL}>
                Email address you used to register *
              </label>
              <input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
                placeholder="you@university.edu"
                className={INPUT}
              />
            </div>

            <div className="mt-5">
              <label className={LABEL}>How did you attend? *</label>
              <RadioChips
                name="attendance_format"
                options={[
                  { label: 'In person', value: 'in-person' },
                  { label: 'Online', value: 'online' },
                  { label: 'Both', value: 'both' },
                ]}
                value={form.attendance_format}
                onChange={(v) => set('attendance_format', v)}
              />
            </div>

            <div className="mt-5">
              <label className={LABEL}>Which days did you attend? *</label>
              <MultiChips
                name="days_attended"
                options={[
                  { label: 'Day 1 · Thu Nov 12', value: 'day1' },
                  { label: 'Day 2 · Fri Nov 13', value: 'day2' },
                  { label: 'Day 3 · Sat Nov 14', value: 'day3' },
                ]}
                values={form.days_attended}
                onChange={(v) => set('days_attended', v)}
              />
            </div>

            <div className="mt-5">
              <label className={LABEL}>Your current level *</label>
              <RadioChips
                name="level"
                options={[
                  { label: 'High school', value: 'high_school' },
                  { label: 'Undergraduate', value: 'undergrad' },
                  { label: "Master's", value: 'masters' },
                  { label: 'PhD', value: 'phd' },
                  { label: 'Faculty / staff', value: 'faculty' },
                  { label: 'Industry', value: 'industry' },
                  { label: 'Other', value: 'other' },
                ]}
                value={form.level}
                onChange={(v) => set('level', v)}
              />
            </div>

            <div className="mt-5">
              <label htmlFor="institution" className={LABEL}>
                Institution or organization (optional)
              </label>
              <input
                id="institution"
                type="text"
                value={form.institution}
                onChange={(e) => set('institution', e.target.value)}
                placeholder="NC A&T State University"
                className={INPUT}
              />
            </div>
          </section>

          {/* Prior experience */}
          <section className={`${CARD} p-6 md:p-8`}>
            <h2 className="font-display text-lg font-bold text-cream">Prior experience</h2>

            <div className="mt-5">
              <label className={LABEL}>
                Before the event, how would you describe your quantum computing experience? *
              </label>
              <RadioChips
                name="prior_experience"
                options={[
                  { label: 'None', value: 'none' },
                  { label: 'Beginner', value: 'beginner' },
                  { label: 'Intermediate', value: 'intermediate' },
                  { label: 'Advanced', value: 'advanced' },
                ]}
                value={form.prior_experience}
                onChange={(v) => set('prior_experience', v)}
              />
            </div>

            <div className="mt-5">
              <label className={LABEL}>
                Before the event, had you ever run a program on real quantum hardware? *
              </label>
              <RadioChips
                name="prior_hardware"
                options={[
                  { label: 'Yes', value: 'yes' },
                  { label: 'No', value: 'no' },
                  { label: 'Not sure', value: 'not_sure' },
                ]}
                value={form.prior_hardware}
                onChange={(v) => set('prior_hardware', v)}
              />
            </div>

            <div className="mt-5">
              <label className={LABEL}>
                During the event, did you run a program on real IBM Quantum hardware? *
              </label>
              <RadioChips
                name="event_hardware"
                options={[
                  { label: 'Yes', value: 'yes' },
                  { label: 'No', value: 'no' },
                  { label: 'Not sure', value: 'not_sure' },
                ]}
                value={form.event_hardware}
                onChange={(v) => set('event_hardware', v)}
              />
            </div>
          </section>

          {/* Learning outcomes */}
          <section className={`${CARD} p-6 md:p-8`}>
            <h2 className="font-display text-lg font-bold text-cream">Learning outcomes</h2>
            <p className="mt-1 text-sm text-cream/60">1 = strongly disagree · 5 = strongly agree</p>
            <LikertRow
              label="I better understand basic quantum computing concepts than I did before the event."
              value={form.outcome_concepts}
              onChange={(v) => set('outcome_concepts', v)}
            />
            <LikertRow
              label="I feel more confident writing and running quantum circuits with Qiskit."
              value={form.outcome_qiskit}
              onChange={(v) => set('outcome_qiskit', v)}
            />
            <LikertRow
              label="The event made me more interested in studying or working in quantum science and technology."
              value={form.outcome_interest}
              onChange={(v) => set('outcome_interest', v)}
            />
          </section>

          {/* Hackathon */}
          <section className={`${CARD} p-6 md:p-8`}>
            <h2 className="font-display text-lg font-bold text-cream">Hackathon</h2>

            <div className="mt-5">
              <label className={LABEL}>Did you take part in the hackathon? *</label>
              <RadioChips
                name="hackathon_participated"
                options={[
                  { label: 'Yes, as a team member', value: 'yes' },
                  { label: 'No', value: 'no' },
                ]}
                value={form.hackathon_participated}
                onChange={(v) => set('hackathon_participated', v)}
              />
            </div>

            {form.hackathon_participated === 'yes' && (
              <div className="mt-5">
                <label className={LABEL}>How useful was the hackathon for applying what you learned?</label>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="shrink-0 text-xs text-cream/50">Not useful</span>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => set('hackathon_usefulness', n)}
                      className={`flex size-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold transition-colors ${
                        form.hackathon_usefulness === n
                          ? 'border-[#FF006B] bg-[#FF006B]/20 text-cream'
                          : 'border-white/15 bg-white/5 text-cream/60 hover:border-white/30'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                  <span className="shrink-0 text-xs text-cream/50">Very useful</span>
                </div>
              </div>
            )}
          </section>

          {/* Event quality */}
          <section className={`${CARD} p-6 md:p-8`}>
            <h2 className="font-display text-lg font-bold text-cream">Event quality</h2>

            <div className="mt-5">
              <label className={LABEL}>Which sessions were most useful? (pick up to 2) *</label>
              <MultiChips
                name="useful_sessions"
                max={2}
                options={[
                  { label: 'Opening keynote', value: 'keynote' },
                  { label: 'IBM guest talk', value: 'ibm' },
                  { label: 'Academic talks', value: 'academic' },
                  { label: 'Hands-on workshops', value: 'workshops' },
                  { label: 'Hackathon', value: 'hackathon' },
                  { label: 'Networking', value: 'networking' },
                  { label: 'Other', value: 'other' },
                ]}
                values={form.useful_sessions}
                onChange={(v) => set('useful_sessions', v)}
              />
            </div>

            <div className="mt-5">
              <label className={LABEL}>
                How likely are you to recommend this event to a friend or colleague? (0 = not at all · 10 = very likely) *
              </label>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {Array.from({ length: 11 }, (_, i) => i).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => set('nps', n)}
                    className={`flex size-10 items-center justify-center rounded-full border text-sm font-semibold transition-colors ${
                      form.nps === n
                        ? 'border-[#00E5FF] bg-[#00E5FF]/20 text-cream'
                        : 'border-white/15 bg-white/5 text-cream/60 hover:border-white/30'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor="improvement" className={LABEL}>
                What one change would improve the event?
              </label>
              <textarea
                id="improvement"
                rows={3}
                value={form.improvement}
                onChange={(e) => set('improvement', e.target.value)}
                placeholder="Your honest suggestion…"
                className={INPUT + ' resize-none'}
              />
            </div>
          </section>

          {/* Optional */}
          <section className={`${CARD} p-6 md:p-8`}>
            <h2 className="font-display text-lg font-bold text-cream">Optional</h2>

            <div className="mt-5">
              <label className={LABEL}>
                May we quote your comment, without your name? *
              </label>
              <RadioChips
                name="quote_ok"
                options={[
                  { label: 'Yes', value: 'yes' },
                  { label: 'No', value: 'no' },
                ]}
                value={form.quote_ok}
                onChange={(v) => set('quote_ok', v)}
              />
            </div>

            <div className="mt-5">
              <label className={LABEL}>
                May we contact you about a testimonial or future events? *
              </label>
              <RadioChips
                name="contact_ok"
                options={[
                  { label: 'Yes', value: 'yes' },
                  { label: 'No', value: 'no' },
                ]}
                value={form.contact_ok}
                onChange={(v) => set('contact_ok', v)}
              />
            </div>

            {form.contact_ok === 'yes' && (
              <div className="mt-4">
                <label htmlFor="contact_email" className={LABEL}>
                  Best email to reach you (if different from your registration email)
                </label>
                <input
                  id="contact_email"
                  type="email"
                  value={form.contact_email}
                  onChange={(e) => set('contact_email', e.target.value)}
                  placeholder="you@email.com"
                  className={INPUT}
                />
              </div>
            )}
          </section>

          <button
            type="submit"
            disabled={!required}
            className="w-full rounded-full bg-[#FDB927] py-4 font-display font-semibold text-[#060914] transition-all hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Submit and get my certificate
          </button>
        </form>
      </div>
    </main>
  )
}
