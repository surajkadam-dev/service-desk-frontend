import Feedback from '@/components/feedback/Feedback'
import DataTable from './DataTable'
import Pagination from './Pagination'
export default function Records({
  query,
  title,
  columns,
  page,
  onPage,
  sort,
  direction,
  onSort,
  empty = 'No records on this page.',
}) {
  const { currentData: data, error, refetch, isFetching } = query
  if (error)
    return (
      <Feedback
        title={'Unable to load ' + title}
        message={
          error.status === 403 ? 'Access denied.' : 'Check your connection and try again.'
        }
        onRetry={refetch}
      />
    )
  if (!data)
    return (
      <p role="status" className="p-4">
        Loading {title}…
      </p>
    )
  const rows = Array.isArray(data) ? data : data.items
  return (
    <section
      aria-busy={isFetching}
      className="min-w-0 overflow-hidden rounded-lg border bg-card"
    >
      {rows.length ? (
        <DataTable
          rows={rows}
          columns={columns}
          caption={title}
          sort={sort}
          direction={direction}
          onSort={onSort}
        />
      ) : (
        <p className="p-5 text-sm text-muted-foreground" role="status">
          {empty}
        </p>
      )}
      {onPage && (
        <Pagination
          page={page}
          total={data.total}
          hasNext={
            Array.isArray(data) ? rows.length === 50 : (page + 1) * data.size < data.total
          }
          onChange={onPage}
        />
      )}
    </section>
  )
}
