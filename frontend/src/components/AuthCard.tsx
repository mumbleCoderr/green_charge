import type { ReactNode } from 'react'

type AuthCardProps = {
  title: ReactNode
  children: ReactNode
  footer: ReactNode
}

// The login and sign up forms: one glass card in the middle of the screen.
function AuthCard({ title, children, footer }: AuthCardProps) {
  return (
    <section className="grid min-h-svh place-items-center px-[var(--gutter)] pt-[120px] pb-[60px]">
      <div className="panel w-[min(440px,100%)] animate-fade-in p-6 sm:p-10">
        <h1 className="display mb-8 text-[44px]">{title}</h1>
        {children}
        <p className="mt-7 text-center text-[var(--text-2)]">{footer}</p>
      </div>
    </section>
  )
}

export default AuthCard
