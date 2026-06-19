import React from 'react'
import { Link } from 'react-router-dom'
import PageShell from '../components/common/PageShell'

const Home = () => {
  const token = localStorage.getItem('token')
  const userJson = localStorage.getItem('user')
  let user = null

  if (userJson) {
    try {
      user = JSON.parse(userJson)
    } catch (e) {
      user = null
    }
  }

  const getCtaLink = () => {
    if (!token || !user) return '/login'
    if (user.role === 'ADMIN') return '/admin'
    if (user.role === 'OFFICER') return '/officer'
    return '/dashboard'
  }

  const getCtaText = () => {
    if (!token || !user) return 'Lodge a Grievance'
    if (user.role === 'ADMIN') return 'Go to Admin Panel'
    if (user.role === 'OFFICER') return 'Go to Officer Dashboard'
    return 'Lodge a Grievance'
  }

  return (
    <div className="bg-slate-50 text-slate-900">
      <section className="relative overflow-hidden bg-slate-950 py-16 text-white">
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-slate-950 via-slate-950/90 to-transparent" />
        <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-8">
          <div className="space-y-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/10 px-4 py-2 text-sm font-semibold text-amber-200">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
              Official Public Grievance Redressal Portal
            </span>
            <div className="space-y-6">
              <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                Fast, transparent, responsive public grievance management
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-300 sm:text-xl">
                File complaints, view audit timelines, and track officer responses from one secure citizen portal.
              </p>
            </div>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link
                to={getCtaLink()}
                className="inline-flex w-full items-center justify-center rounded-3xl bg-amber-400 px-7 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 sm:w-auto"
              >
                {getCtaText()}
              </Link>
              <Link
                to="/about"
                className="inline-flex w-full items-center justify-center rounded-3xl border border-slate-700 bg-slate-900/80 px-7 py-3 text-sm font-semibold text-slate-100 transition hover:bg-slate-800 sm:w-auto"
              >
                How it works
              </Link>
            </div>
          </div>

          <div className="hidden rounded-[2rem] bg-slate-900/90 p-8 shadow-soft sm:block">
            <div className="space-y-6">
              <div className="rounded-3xl border border-slate-700 bg-slate-950/80 p-6 shadow-xl">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.24em] text-amber-300">Assigned case</p>
                    <h2 className="text-2xl font-semibold text-white">#WD-4902</h2>
                  </div>
                  <span className="inline-flex rounded-full bg-emerald-500/15 px-3 py-2 text-sm font-semibold text-emerald-300">
                    Assigned
                  </span>
                </div>
                <div className="mt-6 grid gap-4">
                  <div className="rounded-3xl bg-slate-900/70 p-4">
                    <p className="text-sm text-slate-400">Department</p>
                    <p className="mt-2 font-semibold text-slate-100">Water & Sewage</p>
                  </div>
                  <div className="rounded-3xl bg-slate-900/70 p-4">
                    <p className="text-sm text-slate-400">Officer</p>
                    <p className="mt-2 font-semibold text-slate-100">Officer Asha Patel</p>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-slate-900/80 p-5">
                  <p className="text-sm text-slate-400">Resolution Rate</p>
                  <p className="mt-3 text-3xl font-semibold text-white">98.6%</p>
                </div>
                <div className="rounded-3xl bg-slate-900/80 p-5">
                  <p className="text-sm text-slate-400">Complaints closed</p>
                  <p className="mt-3 text-3xl font-semibold text-white">48,250+</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <PageShell title="Citizen focused workflow" description="Use the portal to submit complaints, monitor progress, and submit feedback without hidden forms or delay.">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              label: 'Register in minutes',
              text: 'Create an account, fill grievance details, and upload supporting documents from any device.',
              icon: 'bi bi-pencil-square',
              color: 'bg-amber-100 text-amber-700'
            },
            {
              label: 'Track every step',
              text: 'Follow investigation timelines with live status updates and officer responses.',
              icon: 'bi bi-clock-history',
              color: 'bg-sky-100 text-sky-700'
            },
            {
              label: 'Rate outcomes',
              text: 'Submit your feedback once a complaint is resolved to help improve transparency.',
              icon: 'bi bi-star-fill',
              color: 'bg-emerald-100 text-emerald-700'
            }
          ].map((item) => (
            <article key={item.label} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <div className={`inline-flex h-14 w-14 items-center justify-center rounded-3xl ${item.color}`}>
                <i className={`${item.icon} text-xl`} />
              </div>
              <h3 className="mt-5 text-xl font-semibold text-slate-950">{item.label}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">{item.text}</p>
            </article>
          ))}
        </div>
      </PageShell>

      <section className="bg-slate-100 py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-3">
            <div className="rounded-3xl bg-white p-8 shadow-sm">
              <h2 className="text-2xl font-semibold text-slate-950">Departments covered</h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">Investigation and redressal requests are routed automatically to the correct municipal teams.</p>
            </div>
            {[
              { title: 'Public Works', detail: 'Roads, drainage, street hygiene', icon: 'bi bi-tools' },
              { title: 'Power & Electricity', detail: 'Streetlights, transformers, billing', icon: 'bi bi-lightning-charge-fill' },
              { title: 'Water & Sewage', detail: 'Pipes, supply, sanitation systems', icon: 'bi bi-droplet-fill' }
            ].map((item) => (
              <div key={item.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-slate-50 text-slate-900">
                  <i className={`${item.icon} text-xl`} />
                </div>
                <h3 className="mt-5 text-xl font-semibold text-slate-950">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="rounded-[2rem] bg-slate-950 p-10 text-white shadow-soft sm:p-14">
            <div className="grid gap-10 lg:grid-cols-[1fr_0.8fr] lg:items-center">
              <div className="space-y-6">
                <p className="text-sm uppercase tracking-[0.3em] text-amber-300">Track case status</p>
                <h2 className="text-3xl font-semibold leading-tight sm:text-4xl">Enter your complaint tracking ID to see live updates.</h2>
                <p className="max-w-2xl text-slate-300">Each grievance receives a unique reference and status timeline so you can stay informed across every stage.</p>
              </div>
              <div className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8">
                <div className="flex items-center gap-3 rounded-3xl bg-slate-950/80 p-4">
                  <i className="bi bi-search text-2xl text-amber-300" />
                  <input
                    type="text"
                    placeholder="Reference ID: #PWD-92043"
                    className="w-full bg-transparent text-slate-100 outline-none placeholder:text-slate-500"
                  />
                </div>
                <Link
                  to={getCtaLink()}
                  className="inline-flex w-full items-center justify-center rounded-3xl bg-amber-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
                >
                  Track complaint
                </Link>
                <p className="text-sm text-slate-400">SSL encrypted, government-approved grievance monitoring.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
