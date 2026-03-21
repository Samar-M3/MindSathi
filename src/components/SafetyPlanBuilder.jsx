import React, { useEffect, useRef, useState } from 'react'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '../firebase/config'

const DEFAULT_CRISIS_NUMBERS = [
  'TPO Nepal: 1660-01-11002 (24/7, free)',
  'iCall Nepal: 9840021600 (Sun-Fri 8AM-8PM)',
]

const STEPS = [
  { id: 'warningSigns', title: 'Recognize the signs', question: 'What are the signs that tell you things are getting hard?', hint: 'e.g. I stop eating, I withdraw from people, I feel hopeless', type: 'tags' },
  { id: 'copingStrategies', title: 'What helps you', question: 'What helps you feel grounded when things get heavy?', hint: 'e.g. a walk outside, music, a shower, calling someone', type: 'tags' },
  { id: 'contacts', title: 'People you trust', question: 'Who are the people you trust most? Add their numbers.', hint: 'Name, phone number, and how you know them', type: 'contacts' },
  { id: 'safePlace', title: 'Your safe place', question: 'Where do you feel safest? Describe it.', hint: 'e.g. my room with the lights low, the park near my house', type: 'textarea' },
  { id: 'reasonsToLive', title: 'Your reasons', question: 'What are your reasons to stay? They can be small things.', hint: 'e.g. my dog, wanting to travel, seeing my sister get married', type: 'tags' },
  { id: 'crisisNumbers', title: 'Helplines for you', question: 'These people are trained to help. Save their numbers.', hint: 'You can add more', type: 'tags', defaultValue: DEFAULT_CRISIS_NUMBERS },
]

const basePlan = {
  warningSigns: [],
  copingStrategies: [],
  contacts: [],
  safePlace: '',
  reasonsToLive: [],
  crisisNumbers: DEFAULT_CRISIS_NUMBERS,
}

export default function SafetyPlanBuilder({ uid, onClose, dark }) {
  const [stepIndex, setStepIndex] = useState(0)
  const [plan, setPlan] = useState(basePlan)
  const [saving, setSaving] = useState('idle') // idle | saving | saved
  const [tagInput, setTagInput] = useState('')
  const [contactForm, setContactForm] = useState({ name: '', phone: '', relationship: '' })
  const saveTimer = useRef(null)
  const isAnon = typeof window !== 'undefined' && sessionStorage.getItem('anonMode') === 'true'

  useEffect(() => {
    const fetchPlan = async () => {
      if (!uid || isAnon) return
      try {
        const snap = await getDoc(doc(db, 'users', uid, 'safetyPlan'))
        if (snap.exists()) {
          const data = snap.data()
          setPlan({
            warningSigns: data.warningSigns || [],
            copingStrategies: data.copingStrategies || [],
            contacts: data.contacts || [],
            safePlace: data.safePlace || '',
            reasonsToLive: data.reasonsToLive || [],
            crisisNumbers: data.crisisNumbers || DEFAULT_CRISIS_NUMBERS,
            createdAt: data.createdAt,
          })
        }
      } catch (e) {
        console.error('Safety plan load failed', e)
      }
    }
    fetchPlan()
  }, [uid, isAnon])

  const scheduleSave = (nextPlan) => {
    setPlan(nextPlan)
    if (saveTimer.current) clearTimeout(saveTimer.current)
    setSaving('saving')
    saveTimer.current = setTimeout(async () => {
      if (!uid || isAnon) {
        setSaving('saved')
        return
      }
      try {
        await setDoc(doc(db, 'users', uid, 'safetyPlan'), {
          ...nextPlan,
          updatedAt: new Date(),
          createdAt: nextPlan.createdAt || new Date(),
        }, { merge: true })
        setSaving('saved')
      } catch (e) {
        console.error('Safety plan save failed', e)
        setSaving('idle')
      }
    }, 800)
  }

  const addTag = (id, value) => {
    if (!value.trim()) return
    const updated = { ...plan, [id]: [...(plan[id] || []), value.trim()] }
    setTagInput('')
    scheduleSave(updated)
  }

  const removeTag = (id, value) => {
    const updated = { ...plan, [id]: (plan[id] || []).filter(t => t !== value) }
    scheduleSave(updated)
  }

  const addContact = () => {
    if (!contactForm.name.trim()) return
    const updated = {
      ...plan,
      contacts: [...(plan.contacts || []), { ...contactForm }],
    }
    setContactForm({ name: '', phone: '', relationship: '' })
    scheduleSave(updated)
  }

  const removeContact = (idx) => {
    const updated = { ...plan, contacts: plan.contacts.filter((_, i) => i !== idx) }
    scheduleSave(updated)
  }

  const currentStep = STEPS[stepIndex]
  const progress = ((stepIndex + 1) / STEPS.length) * 100

  const t = {
    overlay: 'rgba(0,0,0,0.45)',
    cardBg: dark ? '#0f1118' : '#ffffff',
    border: dark ? 'rgba(255,255,255,0.07)' : 'rgba(26,31,54,0.08)',
    text: dark ? '#e8eaf2' : '#1a1f36',
    muted: dark ? '#6b7280' : '#6b7280',
    accent: '#4a7c6b',
  }

  const renderInput = () => {
    if (currentStep.type === 'textarea') {
      return (
        <textarea
          value={plan[currentStep.id] || ''}
          onChange={(e) => scheduleSave({ ...plan, [currentStep.id]: e.target.value })}
          style={{
            width: '100%', minHeight: 120, borderRadius: 14,
            padding: 12, border: `1px solid ${t.border}`,
            background: dark ? '#111522' : '#f8f7f4',
            color: t.text, fontSize: 14, lineHeight: 1.6,
            resize: 'vertical',
          }}
          placeholder={currentStep.hint}
        />
      )
    }

    if (currentStep.type === 'contacts') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {(plan.contacts || []).map((c, idx) => (
            <div key={`${c.name}-${idx}`} style={{
              padding: 10,
              borderRadius: 12,
              border: `1px solid ${t.border}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
              <div style={{ fontSize: 13, color: t.text }}>
                <strong>{c.name}</strong><br />
                <span style={{ color: t.muted }}>{c.phone} · {c.relationship}</span>
              </div>
              <button
                onClick={() => removeContact(idx)}
                style={{
                  background: 'none', border: 'none', color: t.muted,
                  cursor: 'pointer', fontSize: 12,
                }}
              >
                ✕
              </button>
            </div>
          ))}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 8 }}>
            {['name', 'phone', 'relationship'].map(field => (
              <input
                key={field}
                value={contactForm[field]}
                onChange={e => setContactForm({ ...contactForm, [field]: e.target.value })}
                placeholder={field === 'relationship' ? 'Relationship' : field.charAt(0).toUpperCase() + field.slice(1)}
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: `1px solid ${t.border}`,
                  background: dark ? '#111522' : '#f8f7f4',
                  color: t.text,
                  fontSize: 13,
                }}
              />
            ))}
          </div>
          <div>
            <button
              onClick={addContact}
              style={{
                background: t.accent,
                color: '#fff',
                border: 'none',
                borderRadius: 10,
                padding: '10px 14px',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Add contact
            </button>
          </div>
        </div>
      )
    }

    // tags
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {(plan[currentStep.id] || currentStep.defaultValue || []).map((tag, idx) => (
            <span key={`${tag}-${idx}`} style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 10px',
              borderRadius: 999,
              background: dark ? '#111522' : '#f1f0eb',
              border: `1px solid ${t.border}`,
              fontSize: 12,
              color: t.text,
            }}>
              {tag}
              <button
                onClick={() => removeTag(currentStep.id, tag)}
                style={{ background: 'none', border: 'none', color: t.muted, cursor: 'pointer' }}
              >
                ✕
              </button>
            </span>
          ))}
        </div>
        <input
          value={tagInput}
          onChange={e => setTagInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(currentStep.id, tagInput) } }}
          placeholder={currentStep.hint}
          style={{
            padding: '10px 12px',
            borderRadius: 12,
            border: `1px solid ${t.border}`,
            background: dark ? '#111522' : '#f8f7f4',
            color: t.text,
            fontSize: 13,
          }}
        />
      </div>
    )
  }

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: t.overlay,
      backdropFilter: 'blur(10px)',
      zIndex: 250,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=DM+Serif+Display:ital@0;1&display=swap');
        @keyframes slideUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
      <div style={{
        width: 'min(760px, 95vw)',
        background: t.cardBg,
        borderRadius: 22,
        border: `1px solid ${t.border}`,
        boxShadow: dark ? '0 18px 60px rgba(0,0,0,0.5)' : '0 18px 60px rgba(26,31,54,0.15)',
        padding: 22,
        color: t.text,
        animation: 'slideUp 0.3s ease',
        position: 'relative',
      }}>
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: 14, right: 14,
            background: 'none', border: 'none',
            color: t.muted, fontSize: 18, cursor: 'pointer',
          }}
        >
          ✕
        </button>

        <div style={{ marginBottom: 12 }}>
          <div style={{
            height: 6,
            borderRadius: 999,
            background: dark ? '#1a1f2d' : '#f1f0eb',
            overflow: 'hidden',
          }}>
            <div style={{
              width: `${progress}%`,
              height: '100%',
              background: t.accent,
              transition: 'width 0.3s ease',
            }} />
          </div>
          <p style={{ marginTop: 6, fontSize: 12, color: t.muted }}>
            Step {stepIndex + 1} of {STEPS.length}
          </p>
        </div>

        <h2 style={{
          fontFamily: "'DM Serif Display', serif",
          fontSize: 24,
          fontStyle: 'italic',
          marginBottom: 6,
        }}>
          {currentStep.title}
        </h2>
        <p style={{ fontSize: 15, lineHeight: 1.6, color: t.text, marginBottom: 6 }}>
          {currentStep.question}
        </p>
        <p style={{ fontSize: 12, color: t.muted, marginBottom: 12 }}>
          {currentStep.hint}
        </p>

        {renderInput()}

        <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 12, color: t.muted }}>
            {saving === 'saving' ? 'Saving…' : saving === 'saved' ? 'Saved ✓' : ' '}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => setStepIndex(Math.max(stepIndex - 1, 0))}
              disabled={stepIndex === 0}
              style={{
                padding: '8px 14px',
                borderRadius: 10,
                border: `1px solid ${t.border}`,
                background: 'none',
                color: t.text,
                cursor: stepIndex === 0 ? 'not-allowed' : 'pointer',
                opacity: stepIndex === 0 ? 0.5 : 1,
              }}
            >
              Back
            </button>
            <button
              onClick={() => {
                if (stepIndex === STEPS.length - 1) {
                  onClose?.()
                } else {
                  setStepIndex(stepIndex + 1)
                }
              }}
              style={{
                padding: '8px 14px',
                borderRadius: 10,
                border: 'none',
                background: '#1a1f36',
                color: '#fff',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {stepIndex === STEPS.length - 1 ? 'Finish' : 'Next'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
