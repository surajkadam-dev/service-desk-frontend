export function column(key, header, render, sortable = false) {
  return { key, header, render, sortable }
}
export function activeText(row) {
  return row.active ? 'Active' : 'Inactive'
}
