import { Link } from 'react-router-dom'
import PageShell from '../components/common/PageShell'

const Error404 = () => {
  return (
    <PageShell title="Page not found" description="The page you are looking for does not exist.">
      <div className="rounded-[2rem] border border-slate-200 bg-white p-12 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
        <div className="mx-auto max-w-xl">
          <p className="text-6xl font-bold text-amber-500">404</p>
          <h1 className="mt-4 text-3xl font-semibold text-slate-950 dark:text-slate-100">We couldn't find that page.</h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Try using the navigation menu or return to your dashboard.</p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link
              to="/"
              className="inline-flex rounded-full bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
            >
              Go home
            </Link>
            <Link
              to="/profile"
              className="inline-flex rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              View profile
            </Link>
          </div>
        </div>
      </div>
    </PageShell>
  )
}

export default Error404
