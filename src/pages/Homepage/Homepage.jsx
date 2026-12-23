import { Shelly } from '../../components/Shelly';
import Cards from '../../components/Cards/Cards';
import Reminders from '../../components/Reminders/Reminders';
import './Homepage.css';

function Homepage() {
  return (
    <div className="homepage">
      <Reminders />
      <Shelly />
    </div>
  );
}

export default Homepage;
