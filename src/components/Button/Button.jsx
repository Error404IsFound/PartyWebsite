import 'bootstrap-icons/font/bootstrap-icons.css'
import './Button.css'

function getIconClass(name) {
  const iconName = name.startsWith('bi-') ? name : `bi-${name}`
  return `bi ${iconName}`
}

function Button({ children, className, iconLeft, iconRight, ...props }) {
  const classes = [
    'button',
    iconLeft && 'button--has-icon-left',
    iconRight && 'button--has-icon-right',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button className={classes} {...props}>
      {iconLeft && (
        <i
          className={`${getIconClass(iconLeft)} button-icon`}
          aria-hidden="true"
        />
      )}
      {children}
      {iconRight && (
        <i
          className={`${getIconClass(iconRight)} button-icon`}
          aria-hidden="true"
        />
      )}
    </button>
  )
}

export default Button
