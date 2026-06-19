import React from 'react'
import PageShell from '../components/common/PageShell'

const Feedback = () => {
  return (
    <PageShell
      title="Feedback"
      description="Share your experience after a complaint is resolved so the service can continue to improve."
    >
      <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-slate-600 leading-7">
          Citizens can provide ratings and comments here once a grievance is completed, helping officers and administrators close the loop with meaningful feedback.
        </p>
      </div>
    </PageShell>
  )
}

export default Feedback
