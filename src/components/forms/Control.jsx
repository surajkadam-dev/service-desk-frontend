import { useFormContext } from 'react-hook-form'
export default function Control({ name, label, type = 'text', children, ...props }) {
  const {
    register,
    formState: { errors },
  } = useFormContext()
  const field = { ...register(name), ...props, 'aria-invalid': !!errors[name] }
  const style = 'desk-control mt-1 block w-full font-normal aria-invalid:border-destructive'
  return (
    <div>
      <label className="block font-medium">
        {type === 'checkbox' && (
          <input {...field} type="checkbox" className="mr-2 accent-primary" />
        )}
        {label}
        {type !== 'checkbox' &&
          (children ? (
            <select {...field} className={style}>
              {children}
            </select>
          ) : type === 'textarea' ? (
            <textarea {...field} rows={3} className={style} />
          ) : (
            <input {...field} type={type} className={style} />
          ))}
      </label>
      {errors[name] && (
        <p role="alert" className="mt-1 text-destructive">
          {errors[name].message}
        </p>
      )}
    </div>
  )
}
