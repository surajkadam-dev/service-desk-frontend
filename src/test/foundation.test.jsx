import { describe, it, expect, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { render, screen, fireEvent } from '@testing-library/react'
import DashboardLayout from '@/layouts/DashboardLayout'
import Feedback from '@/components/feedback/Feedback'
import { apiRoot } from '@/api/baseQuery'
import { store } from '@/app/store'
import { baseApi } from '@/api/baseApi'
function renderRoute(path = '/') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <DashboardLayout items={[]} />
    </MemoryRouter>,
  )
}
describe('Foundation', () => {
  it('normalises the API prefix and rejects unexpected paths', () => {
    for (const suffix of ['', '/', '/api', '/api/'])
      expect(apiRoot('http://localhost:8080' + suffix)).toBe('http://localhost:8080/api/')
    expect(() => apiRoot('https://example.org/api/api')).toThrow()
  })
  it('initialises a single empty query cache', () => {
    store.dispatch(baseApi.util.resetApiState())
    expect(store.getState()[baseApi.reducerPath].queries).toEqual({})
  })
  it('collapses navigation', async () => {
    renderRoute()
    fireEvent.click(screen.getByLabelText('Collapse navigation'))
    expect(screen.getByLabelText('Expand navigation')).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    fireEvent.click(screen.getByLabelText('Expand navigation'))
    expect(screen.getByLabelText('Collapse navigation')).toBeVisible()
  })
  it('opens and closes the mobile sheet', async () => {
    renderRoute()
    fireEvent.click(screen.getByLabelText('Open navigation'))
    const dialog = await screen.findByRole('dialog', { name: 'Navigation' })
    fireEvent.keyDown(dialog, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('delegates retry to the feature', () => {
    const retry = vi.fn()
    render(<Feedback title="Unable to load" message="Please retry." onRetry={retry} />)
    fireEvent.click(screen.getByRole('button'))
    expect(retry).toHaveBeenCalledOnce()
  })
})
