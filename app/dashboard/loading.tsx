export default function DashboardLoading() {
  return (
    <div className="min-h-screen px-6 sm:px-10 py-10 max-w-5xl mx-auto animate-pulse">
      <div className="flex items-baseline justify-between border-b border-rule pb-4 mb-10">
        <div className="h-3 w-16 bg-rule rounded" />
        <div className="h-3 w-40 bg-rule rounded" />
      </div>

      <div className="flex items-end justify-between mb-12">
        <div className="h-10 w-72 bg-rule rounded" />
        <div className="flex gap-3">
          <div className="h-11 w-24 bg-rule rounded-sm" />
          <div className="h-11 w-36 bg-rule rounded-sm" />
        </div>
      </div>

      <div className="h-40 bg-paperCard border border-rule rounded-sm mb-12" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-14">
        <div className="h-72 bg-paperCard border border-rule rounded-sm" />
        <div className="h-72 bg-paperCard border border-rule rounded-sm" />
      </div>

      <div className="h-64 bg-paperCard border border-rule rounded-sm" />
    </div>
  )
}