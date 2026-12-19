import { Link, useLocation } from 'react-router-dom'
import DataTable from '@/components/tables/DataTable'
import Badge from './Badge'
import { timestamp } from '../workflow'
const columns = [
  {
    accessorKey: 'id',
    header: 'Ticket',
    cell: ({ row }) => <TicketLink ticket={row.original} />,
  },
  {
    accessorKey: 'title',
    header: 'Subject',
    cell: ({ getValue }) => (
      <div className="max-w-xs whitespace-normal break-words font-medium">{getValue()}</div>
    ),
  },
  ...['status', 'priority'].map((key) => ({
    accessorKey: key,
    header: key === 'status' ? 'Status' : 'Priority',
    enableSorting: false,
    cell: ({ getValue }) => <Badge value={getValue()} />,
  })),
  {
    accessorKey: 'assignedTo',
    header: 'Engineer',
    enableSorting: false,
    cell: ({ getValue }) => (getValue() ? '#' + getValue() : 'Unassigned'),
  },
  ...['createdAt', 'updatedAt'].map((key) => ({
    accessorKey: key,
    header: key === 'createdAt' ? 'Created' : 'Updated',
    cell: ({ getValue }) => timestamp(getValue()),
  })),
]
function TicketLink({ ticket }) {
  const { search } = useLocation()
  return (
    <Link
      to={'/tickets/' + ticket.id}
      state={{ queue: search }}
      className="font-semibold text-primary hover:underline"
    >
      {ticket.number}
    </Link>
  )
}
export default function TicketTable({ rows, params, update }) {
  return (
    <DataTable
      columns={columns}
      rows={rows}
      caption="Support tickets"
      sort={params.sort}
      direction={params.direction}
      onSort={(sort) =>
        update({
          sort,
          direction: params.sort === sort && params.direction === 'asc' ? 'desc' : 'asc',
        })
      }
    />
  )
}
