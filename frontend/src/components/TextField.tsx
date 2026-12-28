import { useId, useState, type InputHTMLAttributes } from 'react'

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> & {
  label: string
  error?: string
  onChange: (value: string) => void
}

// A labelled pill input; password fields get a Show/Hide button, errors appear in red under it.
function TextField({ label, error, onChange, type = 'text', ...inputProps }: TextFieldProps) {
  const id = useId()
  const errorId = useId()
  const [isPasswordShown, setIsPasswordShown] = useState(false)
  const isPassword = type === 'password'

  const input = (
    <input
      id={id}
      type={isPassword && isPasswordShown ? 'text' : type}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? errorId : undefined}
      onChange={(event) => onChange(event.target.value)}
      className={`input ${error ? 'invalid' : ''} ${isPassword ? 'pr-[84px]' : ''}`}
      {...inputProps}
    />
  )

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-[var(--text-2)]">
        {label}
      </label>
      {isPassword ? (
        <div className="relative">
          {input}
          <button
            type="button"
            aria-label={isPasswordShown ? 'Hide password' : 'Show password'}
            onClick={() => setIsPasswordShown(!isPasswordShown)}
            className="absolute top-2 right-2 h-9 cursor-pointer rounded-full px-3.5 text-sm font-semibold text-[var(--text-2)] transition-colors duration-200 hover:bg-[var(--line)] hover:text-white"
          >
            {isPasswordShown ? 'Hide' : 'Show'}
          </button>
        </div>
      ) : (
        input
      )}
      {error && (
        <p id={errorId} className="mt-2 ml-[22px] text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

export default TextField
