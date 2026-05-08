import './Homepage.css'
import { useNavigate } from 'react-router-dom'

function Homepage() {
  const navigate = useNavigate()

  const changePage = () => {
    navigate('/Second-page')
  }

  return (
    <div>
      This is the main homepage content
      <button onClick={changePage}>Go to second page</button>
    </div>
  )
}

export default Homepage
