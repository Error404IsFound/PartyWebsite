import './Cards.css';
import Text from '../Text/Text';

function Cards({ title, description, due_date }) {
  return (
    <div className="cards">
      <Text className="cards-title">{title}</Text>
      <Text className="cards-description">{description}</Text>
      <Text className="cards-due_date">{due_date}</Text>
    </div>
  );
}

export default Cards;
