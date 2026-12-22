import { fetchCatalogue } from '@/store/slices/categorySlice'
import { z } from 'zod'
import { useFormContext } from 'react-hook-form'
import Panel from '@/components/common/Panel'
import Feedback from '@/components/feedback/Feedback'
import Editor from '@/components/forms/Editor'
import Control from '@/components/forms/Control'
import { integer } from '@/components/forms/validation'
import { useDispatch } from 'react-redux'
import { updateEngineer } from '@/store/slices/engineerSlice'
import useRecords from '@/utils/useRecords'

const schema = z.object({
  skills: z
    .array(z.string())
    .min(1, 'Select an active skill.')
    .transform((items) => items.join(','))
    .pipe(z.string().max(500)),
  specialty: z.string().trim().max(60),
  capacity: integer(1, 100),
  experience: integer(0, 80),
  available: z.boolean(),
})
function Skills({ options }) {
  const {
    register,
    formState: { errors },
  } = useFormContext()
  return (
    <fieldset>
      <legend className="mb-2 font-medium">Active skills</legend>
      <div className="flex flex-wrap gap-3">
        {options.map((code) => (
          <label key={code}>
            <input type="checkbox" value={code} {...register('skills')} /> {code}
          </label>
        ))}
      </div>
      {errors.skills && <p role="alert">{errors.skills.message}</p>}
    </fieldset>
  )
}
function Profile({ row, close }) {
  const {
    currentData: data,
    error,
    refetch,
  } = useRecords('category', 'list', fetchCatalogue, 'SKILL')
  const dispatch = useDispatch()
  if (error) return <Feedback title="Unable to load skills" onRetry={refetch} />
  if (!data) return <p role="status">Loading skills…</p>
  const options = data.filter((item) => item.active).map((item) => item.code)
  if (!options.length) return <Feedback title="Activate a skill in the catalogue first" />
  const defaults = {
    skills: (row.skills ?? '')
      .split(',')
      .map((code) => code.trim())
      .filter((code) => options.includes(code)),
    specialty: row.specialty ?? '',
    capacity: row.capacity ?? 5,
    experience: row.experience ?? 0,
    available: row.available ?? true,
  }
  return (
    <Editor
      defaults={defaults}
      schema={schema}
      save={(values) => dispatch(updateEngineer({ ...values, id: row.id }))}
      close={close}
      conflict="Check the engineer role and keep capacity at or above the active workload."
    >
      <Skills options={options} />
      <Control name="specialty" label="Specialty" />
      <Control name="capacity" type="number" label="Maximum active tickets (1–100)" />
      <Control name="experience" type="number" label="Years of experience (0–80)" />
      <Control name="available" type="checkbox" label="Available for assignments" />
    </Editor>
  )
}
export default function EngineerEditor({ row }) {
  return (
    <Panel label="Configure" title={'Engineer · ' + row.name}>
      {(close) => <Profile row={row} close={close} />}
    </Panel>
  )
}
