import { Link } from 'react-router-dom'
import PageShell from '../components/common/PageShell'

const ErrorPage = () => {
  return (
    <PageShell title="Something went wrong" description="An unexpected error occurred.">
      <div className="rounded-[2rem] border border-slate-200 bg-white p-12 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
        <div className="mx-auto max-w-xl">
          <p className="text-6xl font-bold text-rose-500">500</p>
          <h1 className="mt-4 text-3xl font-semibold text-slate-950 dark:text-slate-100">Oops, this page encountered an error.</h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Please refresh or try again later. If the issue persists, contact support.</p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link
              to="/"
              className="inline-flex rounded-full bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
            >
              Return home
            </Link>
          </div>
        </div>
      </div>
    </PageShell>
  )
}

export default ErrorPage
