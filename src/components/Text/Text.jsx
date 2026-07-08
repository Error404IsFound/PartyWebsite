import './Text.css'

/** @typedef {'primary' | 'success' | 'warning' | 'error'} TextType */

  
function Text({ children, textType, className, ...props }) {
  const typeClass = textType ? `text--${textType.toLowerCase()}` : '';
  const classes = ['text', typeClass, className].filter(Boolean).join(' ');

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
}

export default Text
