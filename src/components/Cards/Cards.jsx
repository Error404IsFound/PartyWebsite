import './Cards.css';
import Text from '../Text/Text';

function Cards({ title, description, due_date, priority, completed }) {
  const priorityValue = Number(priority);
  const priorityColor =
    priorityValue === 1 ? 'red' : priorityValue === 2 ? 'green' : 'white';

  const priorityText =
    priorityValue === 1 ? 'High' : priorityValue === 2 ? 'Medium' : 'Low';
  return (
    <div className="cards" completed={completed}>
      <Text className="cards-title">{title}</Text>
      <Text className="cards-priority" style={{ color: priorityColor }}>
        Priority: {priorityText}
      </Text>
      <Text className="cards-description">{description}</Text>
      <Text className="cards-due_date">{due_date}</Text>
    </div>
  );
}

export default Cards;
