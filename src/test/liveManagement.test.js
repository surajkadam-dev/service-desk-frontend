import { registerEmployees } from './authorisedEmployee'
import process from 'node:process'
import { it, expect } from 'vitest'
import { store } from '@/app/store'
import { authApi } from '@/features/auth/authApi'
import { signedOut } from '@/features/auth/session'
import { organisationApi } from '@/features/organisation/organisationApi'
import { assetApi } from '@/features/assets/assetApi'
import { operationsApi } from '@/features/operations/operationsApi'

const isolated =
  process.env.DESK_ISOLATED_TEST === 'true' &&
  import.meta.env.VITE_API_BASE_URL === 'http://127.0.0.1:18080' &&
  process.env.ADMIN_PASSWORD
function call(endpoint, args) {
  return store
    .dispatch(endpoint.initiate(args, { forceRefetch: true, subscribe: false }))
    .unwrap()
}
const org = organisationApi.endpoints
const assets = assetApi.endpoints
const ops = operationsApi.endpoints
const password = crypto.randomUUID()
async function login(user) {
  store.dispatch(signedOut())
  await call(
    authApi.endpoints.login,
    user
      ? { email: user.email, password }
      : { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD },
  )
}
it.skipIf(!isolated)(
  'verifies organisation, SLA, asset, audit and inbox operations against Spring',
  async () => {
    const [employee, engineer] = await registerEmployees(
      ['Asset holder', 'Service engineer'].map((name) => ({
        name,
        email: crypto.randomUUID() + '@example.org',
        password,
      })),
    )
    await login()
    const directory = await call(org.directory, {
      engineers: false,
      page: 0,
      sort: 'name',
      direction: 'asc',
    })
    expect(directory.items.some((person) => person.id === employee.id)).toBe(true)
    await call(org.saveDepartment, {
      name: 'Quality Assurance',
      code: 'TEST_QA',
      active: true,
    })
    const department = (await call(org.departments)).find((row) => row.code === 'TEST_QA')
    await call(org.saveDepartment, {
      id: department.id,
      name: 'Quality checks',
      code: department.code,
      active: true,
    })
    await call(org.account, { id: employee.id, departmentId: department.id, active: true })
    const people = await call(org.people, { page: 0, departmentId: department.id })
    expect(people[0].department_id).toBe(department.id)
    await call(org.role, { id: engineer.id, role: 'ENGINEER' })
    expect(
      (await call(org.directory, { engineers: true, page: 0 })).items.some(
        (row) => row.id === engineer.id,
      ),
    ).toBe(true)
    for (const kind of ['SKILL', 'CATEGORY']) {
      await call(org.saveCode, { kind, code: 'QA_SUPPORT', active: true })
      expect(
        (await call(org.catalogue, kind)).find((row) => row.code === 'QA_SUPPORT').active,
      ).toBeTruthy()
    }
    await call(org.engineer, {
      id: engineer.id,
      skills: 'QA_SUPPORT',
      specialty: 'Testing',
      capacity: 7,
      available: true,
      experience: 2,
    })
    expect(
      (await call(org.people, { page: 0 })).find((row) => row.id === engineer.id).capacity,
    ).toBe(7)
    await call(ops.savePolicy, {
      priority: 'LOW',
      responseMinutes: 240,
      resolutionMinutes: 720,
    })
    expect(
      (await call(ops.policies)).find((row) => row.priority === 'LOW').resolution_minutes,
    ).toBe(720)
    expect(Array.isArray(await call(ops.escalations, 0))).toBe(true)
    const input = {
      tag: 'QA_TEST',
      name: 'Test laptop',
      type: 'LAPTOP',
      departmentId: department.id,
      purchased: '2025-01-01',
      warranty: '2027-01-01',
      cost: 1500.25,
    }
    await call(assets.saveAsset, input)
    const [asset] = await call(assets.assets, { page: 0, q: input.tag, status: 'AVAILABLE' })
    expect(asset.asset_type).toBe('LAPTOP')
    const id = asset.id
    await call(assets.saveAsset, { ...input, id, location: 'Desk 3' })
    const move = (action, details = {}) => call(assets.moveAsset, { id, action, ...details })
    await move('ASSIGN', { ownerId: employee.id })
    await login(employee)
    expect(
      (await call(assets.assets, { page: 0 })).find((row) => row.id === id).owner_id,
    ).toBe(employee.id)
    await expect(call(ops.audit, { page: 0 })).rejects.toMatchObject({ status: 403 })
    const messages = await call(ops.notifications, 0)
    expect(await call(ops.unread)).toBeGreaterThan(0)
    await call(ops.markRead, messages[0].id)
    await call(ops.markRead)
    expect(await call(ops.unread)).toBe(0)
    await login(engineer)
    await call(org.availability, false)
    expect((await call(assets.assets, { page: 0 })).some((row) => row.id === id)).toBe(false)
    await login()
    await move('TRANSFER', { ownerId: engineer.id })
    await move('RETURN')
    await move('MAINTENANCE', { engineerId: engineer.id, note: 'Screen check', cost: 25 })
    await move('RETURN')
    await move('RETIRE')
    expect(
      (await call(assets.assetHistory, id)).some((row) => row.action === 'MAINTENANCE'),
    ).toBe(true)
    expect(await call(assets.incidents, id)).toEqual([])
    expect((await call(ops.audit, { action: 'ASSET_', page: 0 })).length).toBeGreaterThan(0)
    store.dispatch(signedOut())
  },
  60000,
)
