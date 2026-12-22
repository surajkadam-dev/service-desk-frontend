import { useState } from 'react'
import PageHeader from '@/components/common/PageHeader'
import Views from '@/components/common/Views'
import { Directory, Membership } from '@/features/organisation/StaffTables'

const Engineers = () => {
  const [view, setView] = useState('directory')
  return (
    <>
      <PageHeader title="Engineers" />
      <Views
        value={view}
        onChange={setView}
        options={{ directory: 'Directory', membership: 'Staff and engineer settings' }}
      />
      {view === 'directory' ? <Directory engineers /> : <Membership engineers />}
    </>
  )
}
export default Engineers
