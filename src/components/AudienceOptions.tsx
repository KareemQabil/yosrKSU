import { audiences } from '../data/community'

/** خيارات الكليات والبلدان داخل <select> */
export const AudienceOptions = () => (
  <>
    {Object.entries(audiences).map(([label, list]) => (
      <optgroup key={label} label={label}>
        {list.map((a) => (
          <option key={a}>{a}</option>
        ))}
      </optgroup>
    ))}
  </>
)
