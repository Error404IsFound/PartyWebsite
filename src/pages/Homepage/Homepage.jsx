import { Button } from '../../components/Button';
import Input from '../../components/Input/Input';
import './Homepage.css';
import { useNavigate } from 'react-router-dom';
import Image from '../../components/Image/Image';

function Homepage() {
  const navigate = useNavigate();

  const changePage = () => {
    navigate('/Second-page');
  };

  return (
    <div>
      This is the main homepage content
      <Button onClick={changePage}>Header</Button>
      <Input
        hoverLabel
        placeholder="Input Text"
        type="number"
        iconLeft="search"
      />
      <Image image="image/ela.jpeg" alt="image" />
      {/* <button onClick={changePage}>Go to second page</button> */}
    </div>
  );
}

export default Homepage;
