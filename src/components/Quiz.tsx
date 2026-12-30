import { useState } from 'react'
import type { QuizQuestion } from '../types.ts'

export function Quiz({ questions }: { questions: QuizQuestion[] }) {
  const [picked, setPicked] = useState<Record<string, number>>({})
  const [revealed, setRevealed] = useState<Record<string, boolean>>({})

  return (
    <div>
      {questions.map((question, index) => {
        const choice = picked[question.id]
        const show = revealed[question.id]
        return (
          <div className="quiz-item" key={question.id}>
            <strong>
              {index + 1}. {question.prompt}
            </strong>
            {question.options.map((option, optionIndex) => {
              let className = 'option'
              if (choice === optionIndex) className += ' picked'
              if (show && optionIndex === question.answer) className += ' right'
              if (show && choice === optionIndex && choice !== question.answer) className += ' wrong'
              return (
                <button
                  type="button"
                  key={option}
                  className={className}
                  onClick={() => setPicked((prev) => ({ ...prev, [question.id]: optionIndex }))}
                >
                  {option}
                </button>
              )
            })}
            <div className="btn-row">
              <button
                type="button"
                className="solid-btn"
                disabled={choice === undefined}
                onClick={() => setRevealed((prev) => ({ ...prev, [question.id]: true }))}
              >
                查看结果
              </button>
              {show ? (
                <span className={choice === question.answer ? 'ok' : 'warn'}>
                  {choice === question.answer ? '回答正确' : '再想一想，下面有解释'}
                </span>
              ) : null}
            </div>
            {show ? <div className="explain">{question.explanation}</div> : null}
          </div>
        )
      })}
    </div>
  )
}
