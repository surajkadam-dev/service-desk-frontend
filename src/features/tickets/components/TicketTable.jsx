import { Link, useLocation } from 'react-router-dom'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import Badge from './Badge'
import { timestamp } from '../workflow'

const TicketTable = ({ rows, params, update }) => {
  const { search } = useLocation()
  const sortableHeader = (key, title) => {
    const active = params.sort === key
    const ascending = params.direction === 'asc'
    const Icon = !active ? ArrowUpDown : ascending ? ArrowUp : ArrowDown
    return (
      <th
        scope="col"
        aria-sort={active ? (ascending ? 'ascending' : 'descending') : undefined}
      >
        <button
          type="button"
          className="flex items-center gap-1 px-4 py-3"
          onClick={() =>
            update({ sort: key, direction: active && ascending ? 'desc' : 'asc' })
          }
        >
          {title}
          <Icon size={14} aria-hidden="true" />
        </button>
      </th>
    )
  }
  return (
    <div className="overflow-x-auto">
      <table
        aria-label="Support tickets"
        className="w-full text-left text-sm whitespace-nowrap"
      >
        <thead className="bg-muted">
          <tr>
            {sortableHeader('id', 'Ticket')}
            {sortableHeader('title', 'Subject')}
            <th scope="col" className="px-4">
              Status
            </th>
            <th scope="col" className="px-4">
              Priority
            </th>
            <th scope="col" className="px-4">
              Engineer
            </th>
            {sortableHeader('createdAt', 'Created')}
            {sortableHeader('updatedAt', 'Updated')}
          </tr>
        </thead>
        <tbody>
          {rows.map((ticket) => (
            <tr key={ticket.id} className="border-t hover:bg-accent [&>td]:px-4 [&>td]:py-3">
              <td>
                <Link
                  to={'/tickets/' + ticket.id}
                  state={{ queue: search }}
                  className="font-semibold text-primary hover:underline"
                >
                  {ticket.number}
                </Link>
              </td>
              <td className="min-w-48 max-w-xs font-medium break-words whitespace-normal">
                {ticket.title}
              </td>
              <td>
                <Badge value={ticket.status} />
              </td>
              <td>
                <Badge value={ticket.priority} />
              </td>
              <td>{ticket.assignedTo == null ? 'Unassigned' : '#' + ticket.assignedTo}</td>
              <td>{timestamp(ticket.createdAt)}</td>
              <td>{timestamp(ticket.updatedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
export default TicketTable
