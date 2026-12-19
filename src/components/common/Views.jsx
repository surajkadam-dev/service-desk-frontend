export default function Views({ options, value, onChange }) {
  return (
    <div className="mb-5 flex flex-wrap gap-2 border-b">
      {Object.entries(options).map(([key, title]) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className="border-b-2 border-transparent px-3 py-3 text-sm font-semibold aria-pressed:border-primary aria-pressed:text-primary"
        >
          {title}
        </button>
      ))}
    </div>
  )
}
