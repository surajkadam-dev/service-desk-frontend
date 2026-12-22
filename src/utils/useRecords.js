import { useCallback, useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'

// Cancel the previous request when filters change or the view closes.
export default function useRecords(slice, field, load, params, enabled = true) {
  const dispatch = useDispatch()
  const request = useSelector((state) => state[slice][field])
  const revision = useSelector((state) => {
    if (slice === 'report' && field === 'types') return 0
    if (field === 'people') return state.employee.revision + state.engineer.revision
    return state[slice].revision
  })
  const pending = useRef(null)
  const refetch = useCallback(() => {
    if (!enabled || pending.current) return
    const task = dispatch(load(params))
    pending.current = task
    task.then(() => {
      if (pending.current === task) pending.current = null
    })
  }, [dispatch, load, params, enabled])

  useEffect(() => {
    if (!enabled) return
    refetch()
    window.addEventListener('focus', refetch)
    window.addEventListener('online', refetch)
    const timer =
      field === 'records' || slice === 'notification'
        ? window.setInterval(() => {
            if (!document.hidden) refetch()
          }, 60000)
        : undefined
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', refetch)
      window.removeEventListener('online', refetch)
      pending.current?.abort()
      pending.current = null
    }
  }, [slice, field, refetch, revision, enabled])

  const current = enabled && request.key === JSON.stringify(params)
  return {
    currentData: current ? request.data : null,
    error: current && request.error ? { status: request.error } : null,
    isFetching: !current || request.loading,
    refetch,
  }
}
