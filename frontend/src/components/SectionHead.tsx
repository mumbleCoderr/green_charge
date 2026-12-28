import type { ReactNode } from 'react'

type SectionHeadProps = {
  title: ReactNode
  description: ReactNode
  isVisible: boolean
}

// Big two-line title on the left, a short description on the right, used at the top of every section.
function SectionHead({ title, description, isVisible }: SectionHeadProps) {
  return (
    <div
      className={`mb-10 grid items-end gap-5 transition-[opacity,translate] duration-800 ease-out-strong lg:grid-cols-[1fr_minmax(260px,420px)] lg:gap-12 ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
      }`}
    >
      <h2 className="display text-[clamp(26px,8.5vw,36px)] sm:text-[clamp(36px,4.6vw,68px)]">{title}</h2>
      <div className="text-lg text-[var(--text-2)]">{description}</div>
    </div>
  )
}

export default SectionHead
