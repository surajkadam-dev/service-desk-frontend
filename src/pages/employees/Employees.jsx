import { Button } from '@/components/ui/button'
import RegistrationDialog from '@/features/organisation/RegistrationDialog'
import RegistrationsTable from '@/features/organisation/RegistrationsTable'
import { useState } from 'react'
import { Directory, Membership } from '@/features/organisation/StaffTables'
import PageHeader from '@/components/common/PageHeader'
import Views from '@/components/common/Views'
const Employees = () => {
  const [dialog, setDialog] = useState(null)
  const [view, setView] = useState('directory')
  return (
    <>
      <PageHeader title="Users">
        <Button onClick={() => setDialog({ action: 'authorise' })}>Authorise employee</Button>
      </PageHeader>
      <Views
        value={view}
        onChange={setView}
        options={{
          directory: 'Directory',
          registrations: 'Registration authorisations',
          membership: 'Membership and access',
        }}
      />
      {dialog && <RegistrationDialog {...dialog} onClose={() => setDialog(null)} />}
      {view === 'registrations' ? (
        <RegistrationsTable open={setDialog} />
      ) : view === 'directory' ? (
        <Directory />
      ) : (
        <Membership />
      )}
    </>
  )
}

export default Employees
