import React from 'react'
import { Link } from 'react-router-dom'

const Footer = () => {
  return (
    <footer className="bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-4">
          <div>
            <h5 className="text-xl font-semibold text-white">CMS Desk</h5>
            <p className="mt-3 text-sm leading-7 text-slate-400">
              Centralized grievance redressal system for citizens, officers, and administrators with secure tracking, audit logs, and status updates.
            </p>
            <div className="mt-5 flex items-center gap-4 text-slate-400">
              <a href="#" aria-label="Twitter" className="transition hover:text-amber-400"><i className="bi bi-twitter"></i></a>
              <a href="#" aria-label="Facebook" className="transition hover:text-amber-400"><i className="bi bi-facebook"></i></a>
              <a href="#" aria-label="YouTube" className="transition hover:text-amber-400"><i className="bi bi-youtube"></i></a>
              <a href="#" aria-label="LinkedIn" className="transition hover:text-amber-400"><i className="bi bi-linkedin"></i></a>
            </div>
          </div>

          <div>
            <h6 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-300">Portal Links</h6>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li><Link to="/" className="transition hover:text-white">Home Portal</Link></li>
              <li><Link to="/about" className="transition hover:text-white">About CMS</Link></li>
              <li><Link to="/login" className="transition hover:text-white">Lodge Grievance</Link></li>
              <li><Link to="/login" className="transition hover:text-white">Track Status</Link></li>
              <li><Link to="/register" className="transition hover:text-white">Citizen Register</Link></li>
            </ul>
          </div>

          <div>
            <h6 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-300">Departments</h6>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li><a href="#PWD" className="transition hover:text-white">Public Works (PWD)</a></li>
              <li><a href="#Electricity" className="transition hover:text-white">Electricity & Power</a></li>
              <li><a href="#Water" className="transition hover:text-white">Water & Sewage Systems</a></li>
              <li><a href="#Sanitation" className="transition hover:text-white">Sanitation & Waste</a></li>
              <li><a href="#Health" className="transition hover:text-white">Public Health Department</a></li>
            </ul>
          </div>

          <div>
            <h6 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-300">Helpline & Support</h6>
            <div className="mt-4 space-y-4 text-sm text-slate-400">
              <div className="space-y-1">
                <p className="font-semibold text-white">Toll-Free Support</p>
                <a href="tel:1800114506" className="transition hover:text-white">1800-11-4506 (24/7)</a>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-white">Email Address</p>
                <a href="mailto:support.grievance@gov.in" className="transition hover:text-white">support.grievance@gov.in</a>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-white">Administrative Head</p>
                <p>Darpg, Sansad Marg, New Delhi, India</p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-6 text-sm text-slate-500 sm:flex sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} Central Complaint Redressal & Management System. All rights reserved.</p>
          <div className="mt-4 flex flex-wrap items-center gap-3 sm:mt-0">
            <a href="#" className="transition hover:text-white">Privacy Policy</a>
            <span className="text-slate-700">|</span>
            <a href="#" className="transition hover:text-white">Terms of Service</a>
            <span className="text-slate-700">|</span>
            <a href="#" className="transition hover:text-white">Accessibility Statement</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
