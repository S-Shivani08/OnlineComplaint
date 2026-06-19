import React from 'react'

const PageShell = ({ title, description, children }) => {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {(title || description) && (
        <header className="mb-8 space-y-3">
          {title && <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{title}</h1>}
          {description && <p className="max-w-3xl text-slate-600 sm:text-base">{description}</p>}
        </header>
      )}
      <div className="space-y-6">{children}</div>
    </section>
  )
}

export default PageShell
