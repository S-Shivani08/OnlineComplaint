import React from 'react'

const ComplaintCard = ({ complaint }) => {
  return (
    <article className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{complaint.priority || 'MEDIUM'} priority</p>
          <h3 className="text-xl font-semibold text-slate-950">{complaint.title}</h3>
          <p className="text-sm text-slate-600">{complaint.description?.slice(0, 120)}{complaint.description?.length > 120 ? '…' : ''}</p>
        </div>
        <div className="space-y-2 text-right text-sm">
          <p className="font-semibold text-slate-900">{complaint.complaintId}</p>
          <p className="text-slate-500">{new Date(complaint.createdAt).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div>
          <span className="block text-[11px] uppercase tracking-[0.26em] text-slate-400">Status</span>
          <span className="mt-1 inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-700">{complaint.status}</span>
        </div>
        <div>
          <span className="block text-[11px] uppercase tracking-[0.26em] text-slate-400">Category</span>
          <p className="mt-1 text-sm text-slate-700">{complaint.complaintType?.name || 'Unknown'}</p>
        </div>
        <div>
          <span className="block text-[11px] uppercase tracking-[0.26em] text-slate-400">Location</span>
          <p className="mt-1 text-sm text-slate-700">{complaint.location?.city || complaint.location?.address || 'Not specified'}</p>
        </div>
      </div>
    </article>
  )
}

export default ComplaintCard
