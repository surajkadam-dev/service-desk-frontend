import { useEffect, useCallback, useRef } from 'react'
import { releaseTicketView } from '@/store/slices/ticketSlice'
import { useDispatch, useSelector } from 'react-redux'

// Each view owns a single request. Keep its retry and focus handlers in sync.
export default function useTicketRead(field, load, args, enabled = true) {
  const dispatch = useDispatch()
  const request = useSelector((state) => state.ticket[field])
  const revision = useSelector((state) => {
    if (field === 'history') return state.ticket.historyRevision + state.ticket.revision
    if (['details', 'recommendations', 'list'].includes(field)) return state.ticket.revision
    return 0
  })
  const pending = useRef(null)
  const refetch = useCallback(() => {
    if (!enabled || pending.current) return
    const request = dispatch(load(args))
    pending.current = request
    request.then(() => {
      if (pending.current === request) pending.current = null
    })
  }, [dispatch, load, args, enabled])

  useEffect(
    () => () => {
      dispatch(releaseTicketView(field))
    },
    [dispatch, field],
  )

  useEffect(() => {
    if (!enabled) return
    refetch()
    window.addEventListener('focus', refetch)
    window.addEventListener('online', refetch)
    return () => {
      pending.current?.abort()
      pending.current = null
      window.removeEventListener('focus', refetch)
      window.removeEventListener('online', refetch)
    }
  }, [enabled, refetch, revision])
  const matches = enabled && request.key === JSON.stringify(args)
  return {
    data: matches ? request.data : null,
    error: matches ? request.error : null,
    isFetching: !matches || request.loading,
    refetch,
  }
}
