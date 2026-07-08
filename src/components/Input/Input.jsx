import { useState } from 'react';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './Input.css';

function getIconClass(name) {
  const iconName = name.startsWith('bi-') ? name : `bi-${name}`;
  return `bi ${iconName}`;
}

function Input({
  className,
  hoverLabel = false,
  iconLeft,
  iconRight,
  label,
  placeholder,
  value,
  defaultValue,
  onChange,
  ...props
}) {
  const labelText = label ?? placeholder;
  const [internalValue, setInternalValue] = useState(defaultValue ?? '');
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;
  const isFilled = String(currentValue).length > 0;
  const hasIcons = Boolean(iconLeft || iconRight);

  const inputClasses = [
    'input',
    iconLeft && 'input--has-icon-left',
    iconRight && 'input--has-icon-right',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const handleChange = (event) => {
    if (!isControlled) {
      setInternalValue(event.target.value);
    }
    onChange?.(event);
  };

  const inputElement = (
    <input
      className={inputClasses}
      placeholder={hoverLabel ? undefined : placeholder}
      value={hoverLabel ? (isControlled ? value : internalValue) : value}
      defaultValue={hoverLabel ? undefined : defaultValue}
      onChange={hoverLabel ? handleChange : onChange}
      {...props}
    />
  );

  if (!hoverLabel && !hasIcons) {
    return inputElement;
  }

  const wrapperClasses = [
    'input-wrapper',
    hoverLabel && 'input-wrapper--floating',
    hoverLabel && isFilled && 'is-filled',
    iconLeft && 'has-icon-left',
    iconRight && 'has-icon-right',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={wrapperClasses}>
      {iconLeft && (
        <i
          className={`${getIconClass(iconLeft)} input-icon input-icon--left`}
          aria-hidden="true"
        />
      )}
      {hoverLabel && labelText && (
        <label className="input-label">{labelText}</label>
      )}
      {inputElement}
      {iconRight && (
        <i
          className={`${getIconClass(iconRight)} input-icon input-icon--right`}
          aria-hidden="true"
        />
      )}
    </div>
  );
}

export default Input;
