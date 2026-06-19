import React from 'react'
import PageShell from '../components/common/PageShell'

const About = () => {
  return (
    <PageShell
      title="About the Grievance Portal"
      description="A clean citizen-facing dashboard for submitting complaints, tracking status, and reviewing responses from officers."
    >
      <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-slate-600 leading-7">
          This portal is designed to connect citizens with municipal officers and administrators through a single, secure platform. Users can register complaints, upload documentation, and monitor progress with transparent audit logs.
        </p>
        <ul className="mt-8 space-y-4 text-slate-600">
          <li className="rounded-3xl border border-slate-200 bg-slate-50 p-5">Secure login and token-based authentication for all registered users.</li>
          <li className="rounded-3xl border border-slate-200 bg-slate-50 p-5">Role-based dashboards for citizens, officers, and administrators.</li>
          <li className="rounded-3xl border border-slate-200 bg-slate-50 p-5">Modern responsive layout built with Tailwind CSS and React.</li>
        </ul>
      </div>
    </PageShell>
  )
}

export default About
