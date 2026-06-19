import React from 'react'
import ComplaintCard from './ComplaintCard'

const ComplaintList = ({ complaints }) => {
  if (!complaints || complaints.length === 0) {
    return (
      <div className="rounded-[2rem] border border-slate-200 bg-white p-8 text-center text-slate-600 shadow-sm">
        No complaints have been submitted yet. Start by raising a new complaint using the form.
      </div>
    )
  }

  return (
    <div className="grid gap-4">
      {complaints.map((complaint) => (
        <ComplaintCard key={complaint._id} complaint={complaint} />
      ))}
    </div>
  )
}

export default ComplaintList
