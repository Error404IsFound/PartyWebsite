import './Dropdown.css';

function Dropdown({ title, options, value, onChange }) {
  return (
    <label className="dropdown">
      <span className="dropdown-title">{title}</span>
      <select
        className="dropdown-select"
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

export default Dropdown;
