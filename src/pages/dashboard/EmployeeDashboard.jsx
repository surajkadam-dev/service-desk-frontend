import PersonalSummary from '@/features/dashboard/PersonalSummary'

const EmployeeDashboard = () => (
  <section className="space-y-3">
    <h2 className="font-semibold">My ticket summary</h2>
    <PersonalSummary label="Raised by me" />
  </section>
)
export default EmployeeDashboard
