import './Text.css'

/** @typedef {'primary' | 'success' | 'warning' | 'error'} TextType */

  
function Text({ children, textType, className, }) {
  return <div className="text">
    <text>{children}</text>
  </div>
}

export default Text
