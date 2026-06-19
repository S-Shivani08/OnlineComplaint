import React from 'react'
import PageShell from '../components/common/PageShell'

const ComplaintDetail = () => {
  return (
    <PageShell
      title="Complaint Details"
      description="View the selected complaint, officer notes, and the latest status updates in a single view."
    >
      <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-slate-600 leading-7">
          This page will display detailed information for a complaint once an ID is selected, including incident description, assigned department, and case history.
        </p>
      </div>
    </PageShell>
  )
}

export default ComplaintDetail
