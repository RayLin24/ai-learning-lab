import { useEffect, useRef, useState } from 'react'
import { loadChallenges, saveChallenge } from '../../lib/challenges.ts'
import { sendLabCommand, subscribeLabStatus, type LabOutcome } from '../../lib/labBridge.ts'
import type { PredictChallengeSpec } from '../../types.ts'

const OUTCOME_LABEL: Record<Exclude<LabOutcome, 'idle' | 'running'>, string> = {
  settled: '平稳到底',
  oscillate: '来回震荡',
  escaped: '冲出山谷',
}

export function PredictChallenge({
  lessonSlug,
  spec,
}: {
  lessonSlug: string
  spec: PredictChallengeSpec
}) {
  const stored = loadChallenges()[spec.id]
  const [choice, setChoice] = useState(stored?.choice ?? '')
  const [passed, setPassed] = useState(Boolean(stored?.passed))
  const [observed, setObserved] = useState<LabOutcome>('idle')
  const [revealed, setRevealed] = useState(Boolean(stored?.passed))
  const attemptActive = useRef(false)
  const passedRef = useRef(Boolean(stored?.passed))
  const choiceRef = useRef(stored?.choice ?? '')

  useEffect(() => {
    passedRef.current = passed
  }, [passed])

  useEffect(() => {
    choiceRef.current = choice
  }, [choice])

  useEffect(() => {
    return subscribeLabStatus(lessonSlug, (event) => {
      setObserved(event.outcome)
      if (!event.terminal) return
      if (passedRef.current || loadChallenges()[spec.id]?.passed) {
        setPassed(true)
        setRevealed(true)
        return
      }
      if (!attemptActive.current || !choiceRef.current) return
      attemptActive.current = false
      setRevealed(true)
      const matched = choiceRef.current === spec.answerId && event.outcome === spec.expectedOutcome
      if (matched) {
        setPassed(true)
        passedRef.current = true
        saveChallenge(spec.id, { choice: choiceRef.current, passed: true })
      } else {
        saveChallenge(spec.id, { choice: choiceRef.current, passed: false })
      }
    })
  }, [lessonSlug, spec.answerId, spec.expectedOutcome, spec.id])

  const pick = (id: string) => {
    if (passedRef.current) return
    setChoice(id)
    setRevealed(false)
    saveChallenge(spec.id, { choice: id, passed: false })
  }

  const observedLabel =
    observed === 'settled' || observed === 'oscillate' || observed === 'escaped' ? OUTCOME_LABEL[observed] : null

  return (
    <section className={`block teach-challenge ${passed ? 'passed' : ''}`} id="challenge">
      <h3>
        {passed ? <span className="teach-check" aria-hidden="true">✓</span> : null}
        先猜后看
      </h3>
      <p>{spec.prompt}</p>
      <div className="teach-options">
        {spec.options.map((option) => {
          let className = 'teach-option'
          if (choice === option.id) className += ' picked'
          if (revealed && option.id === spec.answerId) className += ' right'
          if (revealed && choice === option.id && choice !== spec.answerId) className += ' wrong'
          return (
            <button key={option.id} type="button" className={className} onClick={() => pick(option.id)}>
              {option.label}
            </button>
          )
        })}
      </div>
      <p className="hint">{spec.verifyHint}</p>
      <div className="btn-row">
        <button
          type="button"
          className="solid-btn"
          disabled={!choice}
          onClick={() => {
            attemptActive.current = true
            sendLabCommand(lessonSlug, {
              type: 'prepare-challenge',
              lr: spec.prepare.lr,
              momentum: spec.prepare.momentum,
            })
            document.getElementById('lab')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }}
        >
          {spec.prepareLabel}
        </button>
        {passed ? <span className="ok">通关小目标完成：你先预测，再亲眼验证了结果。</span> : null}
      </div>
      {revealed && observedLabel ? (
        <div className="explain">
          实验台看到的结果是「{observedLabel}」。
          {choice === spec.answerId ? spec.explanation : '这次预测和实验结果不一致，可以改选后再验证一次。'}
        </div>
      ) : null}
    </section>
  )
}
