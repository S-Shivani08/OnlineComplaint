import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()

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

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
    setMenuOpen(false)
  }

  return (
    <nav className="bg-slate-950 text-slate-100 shadow-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="text-xl font-semibold tracking-tight text-white">
          <span className="text-amber-400">CMS</span> Desk
        </Link>

        <button
          type="button"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen((open) => !open)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 lg:hidden"
        >
          <i className={`bi ${menuOpen ? 'bi-x-lg' : 'bi-list'}`}></i>
        </button>

        <div className={`w-full basis-full transition-all duration-200 lg:basis-auto lg:w-auto ${menuOpen ? 'block' : 'hidden'} lg:block`}>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-4">
            <Link to="/about" className="rounded-lg px-3 py-2 text-sm text-slate-200 transition hover:bg-slate-800 hover:text-white">
              About Us
            </Link>

            {token && user ? (
              <>
                <div className="rounded-lg bg-slate-900 px-3 py-2 text-sm text-slate-300">
                  Logged in: <span className="font-medium text-white">{user.name}</span> ({user.role})
                </div>

                <Link
                  to={
                    user.role === 'ADMIN'
                      ? '/admin'
                      : user.role === 'OFFICER'
                      ? '/officer'
                      : user.role === 'DEPARTMENT_HEAD'
                      ? '/department-head'
                      : '/dashboard'
                  }
                  className="rounded-lg px-3 py-2 text-sm text-slate-200 transition hover:bg-slate-800 hover:text-white"
                  onClick={() => setMenuOpen(false)}
                >
                  {user.role === 'ADMIN'
                    ? 'Admin Panel'
                    : user.role === 'OFFICER'
                    ? 'Officer Panel'
                    : user.role === 'DEPARTMENT_HEAD'
                    ? 'Department Head'
                    : 'My Dashboard'}
                </Link>

                <Link
                  to="/profile"
                  className="rounded-lg px-3 py-2 text-sm text-slate-200 transition hover:bg-slate-800 hover:text-white"
                  onClick={() => setMenuOpen(false)}
                >
                  Profile
                </Link>

                <button
                  onClick={handleLogout}
                  className="rounded-lg border border-rose-500 bg-rose-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-400"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-3 py-2 text-sm text-slate-200 transition hover:bg-slate-800 hover:text-white"
                  onClick={() => setMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
                  onClick={() => setMenuOpen(false)}
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
