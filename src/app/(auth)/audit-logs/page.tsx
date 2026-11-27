'use client';

import AuditLogsTable from './AuditLogsTable';





export default function LoanRequestsPage() {

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Audit Logs</h1>
          <p className="text-gray-600">Manage and review all facility applications</p>
        </div>
        {/* <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
            <Download size={16} />
            Export
          </button>
          <button className="flex items-center gap-2 px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700">
            <RefreshCw size={16} />
            Refresh
          </button>
          <button onClick={() => setShowCalendar(true)} className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
            <Clock size={16} />
            Calendar
          </button>
        </div> */}
      </div>

      <AuditLogsTable />


      {/* {showSchedulerFor && activeLoan && (
        <RepaymentScheduler loanId={activeLoan.id} amount={activeLoan.amount} tenureMonths={12} onClose={() => setShowSchedulerFor(null)} />
      )}

      {showCalendar && (
        <RepaymentCalendar onClose={() => {
          setShowCalendar(false)
        }} onView={(r) => alert(`Repayment: ${r.loanId} ${r.date} ${r.amount}`)} />
      )} */}
    </div>
  );
}


//  <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
//                           <div className="py-1">
//                             <button
//                               onClick={() => handleStatusChange(request.id, 'approved')}
//                               className="block w-full text-left px-4 py-2 text-sm text-green-700 hover:bg-green-50"
//                             >
//                               Approve
//                             </button>
//                             <button
//                               onClick={() => handleStatusChange(request.id, 'rejected')}
//                               className="block w-full text-left px-4 py-2 text-sm text-red-700 hover:bg-red-50"
//                             >
//                               Reject
//                             </button>
//                             <button
//                               onClick={() => handleStatusChange(request.id, 'under_review')}
//                               className="block w-full text-left px-4 py-2 text-sm text-blue-700 hover:bg-blue-50"
//                             >
//                               Move to Review
//                             </button>
//                             <button
//                               onClick={() => handleStatusChange(request.id, 'documentation_required')}
//                               className="block w-full text-left px-4 py-2 text-sm text-orange-700 hover:bg-orange-50"
//                             >
//                               Request Documents
//                             </button>
//                           </div>
//                           <div className="py-1 border-t">
//                             <button
//                               onClick={() => setShowSchedulerFor(request.id)}
//                               className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
//                             >
//                               Repayment Schedule
//                             </button>
//                           </div>
//                         </div>