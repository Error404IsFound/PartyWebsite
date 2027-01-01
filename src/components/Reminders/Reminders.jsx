import Cards from '../Cards/Cards';
import Dropdown from '../Dropdown/Dropdown';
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

function isCompleted(reminder) {
  return reminder?.completed === true || reminder?.completed === 'true';
}

function priorityLabel(priority) {
  const value = Number(priority);
  if (value === 1) return 'High';
  if (value === 2) return 'Medium';
  return 'Low';
}

function Reminders() {
  const [reminders, setReminders] = useState(readReminders);
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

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
      {/* <Text className="reminders-title">Reminders</Text> */}
      <Dropdown
        title="Priority"
        options={['All', 'High', 'Medium', 'Low']}
        value={priorityFilter}
        onChange={setPriorityFilter}
      />
      <Dropdown
        title="Status"
        options={['All', 'Completed', 'Not completed']}
        value={statusFilter}
        onChange={setStatusFilter}
      />
      {reminders
        .filter((reminder) => {
          const matchesPriority =
            priorityFilter === 'All' ||
            priorityLabel(reminder.priority) === priorityFilter;
          const completed = isCompleted(reminder);
          const matchesStatus =
            statusFilter === 'All' ||
            (statusFilter === 'Completed' && completed) ||
            (statusFilter === 'Not completed' && !completed);

          return matchesPriority && matchesStatus;
        })
        .map((reminder, index) => (
          <Cards
            key={reminder.id ?? `${reminder.title}-${index}`}
            title={reminder.title}
            description={reminder.description}
            due_date={reminder.due_date}
            priority={reminder.priority}
            completed={reminder.completed}
          />
        ))}
    </div>
  );
}

export default Reminders;
