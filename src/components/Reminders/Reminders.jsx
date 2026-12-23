import Cards from '../Cards/Cards';
import Text from '../Text/Text';
import './Reminders.css';
import { useState, useEffect } from 'react';

const REMINDERS_KEY = 'user-reminders';
const REMINDERS_CHANGED_EVENT = 'user-reminders-changed';

function readReminders() {
  try {
    const parsed = JSON.parse(localStorage.getItem(REMINDERS_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function Reminders() {
  const [reminders, setReminders] = useState(readReminders);

  useEffect(() => {
    const syncReminders = () => {
      setReminders(readReminders());
    };

    const handleStorage = (event) => {
      if (event.key === REMINDERS_KEY || event.key === null) {
        syncReminders();
      }
    };

    syncReminders();
    window.addEventListener('storage', handleStorage);
    window.addEventListener(REMINDERS_CHANGED_EVENT, syncReminders);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(REMINDERS_CHANGED_EVENT, syncReminders);
    };
  }, []);

  return (
    <div className="reminders">
      <Text className="reminders-title">Reminders</Text>
      {reminders.map((reminder, index) => (
        <Cards
          key={reminder.id ?? `${reminder.title}-${index}`}
          title={reminder.title}
          description={reminder.description}
          due_date={reminder.due_date}
        />
      ))}
    </div>
  );
}

export default Reminders;
