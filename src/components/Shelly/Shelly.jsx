import { Button } from '../Button';
import Input from '../Input/Input';
import Text from '../Text/Text';
import './Shelly.css';
import { useEffect, useState } from 'react';

function readReminders() {
  try {
    const parsed = JSON.parse(localStorage.getItem(REMINDERS_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const CHAT_COMPLETIONS_URL = '/v1/chat/completions';
const CHAT_MODEL = 'google/gemma-4-26b-a4b-qat';
const STORAGE_KEY = 'shelly-chat-history';
const COLOR_KEY = 'shelly-background-color';
const REMINDERS_KEY = 'user-reminders';
const SYSTEM_PROMPT = `You are a helpful secretary named Shelly that can answer questions and help with tasks. When the user asks to change the page background, 
call set_background_color. Do not claim the color changed unless the tool result says it did. 
The date today is ${new Date().toLocaleDateString()}.
Here are the reminders: ${JSON.stringify(readReminders())}`;

const TOOLS = [
  {
    type: 'function',
    function: {
      name: 'create_reminder',
      description:
        'Create a reminder for the user. The reminder will be displayed in the reminders section.',
      parameters: {
        type: 'object',
        properties: {
          title: {
            type: 'string',
            description: 'The title of the reminder.',
          },
          description: {
            type: 'string',
            description: 'The description of the reminder.',
          },
          due_date: {
            type: 'string',
            description:
              'The due date of the reminder. Use the format MM/DD/YYYY.',
          },
          priority: {
            type: 'number',
            description:
              'The priority of the reminder. 1 is the highest priority, 3 is the lowest priority. By default, make it 3.',
          },
          completed: {
            type: 'boolean',
            description:
              'Whether the reminder is completed. By default, make it false.',
          },
        },
        required: ['title', 'due_date', 'description', 'priority', 'completed'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'modify_reminder',
      description:
        'Modify a reminder for the user. The reminder will be displayed in the reminders section. This is separate from delete.',
      parameters: {
        type: 'object',
        properties: {
          title: {
            type: 'string',
            description: 'The title of the reminder.',
          },
          description: {
            type: 'string',
            description: 'The description of the reminder.',
          },
          due_date: {
            type: 'string',
            description:
              'The due date of the reminder. Use the format MM/DD/YYYY.',
          },
          priority: {
            type: 'number',
            description:
              'The priority of the reminder. 1 is the highest priority, 3 is the lowest priority. By default, make it 3.',
          },
          completed: {
            type: 'boolean',
            description:
              'Whether the reminder is completed. By default, make it false.',
          },
        },
        required: ['title', 'due_date', 'description', 'priority', 'completed'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'delete_reminder',
      description:
        'Delete a reminder for the user. The reminder will be displayed in the reminders section. This is separate from modify.',
      parameters: {
        type: 'object',
        properties: {
          title: {
            type: 'string',
            description: 'The title of the reminder.',
          },
        },
        required: ['title'],
      },
    },
  },
];

function loadHistory() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item) =>
        item &&
        (item.role === 'user' || item.role === 'assistant') &&
        typeof item.content === 'string',
    );
  } catch {
    return [];
  }
}

function applyBackgroundColor(color) {
  document.documentElement.style.setProperty('--bg', color);
  document.body.style.background = color;
}

function setBackgroundColor(color) {
  const value = String(color ?? '').trim();
  if (!value || !CSS.supports('color', value)) {
    return `Could not use "${value}" as a color.`;
  }

  applyBackgroundColor(value);
  localStorage.setItem(COLOR_KEY, value);
  return `Background color set to ${value}.`;
}

function parseToolArguments(raw) {
  if (!raw) return {};
  if (typeof raw === 'object') return raw;

  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function normalizePriority(priority) {
  const value = Number(priority);
  return value === 1 || value === 2 || value === 3 ? value : 3;
}

function normalizeCompleted(completed) {
  return completed === true || completed === 'true';
}

function createReminder(title, description, due_date, priority, completed) {
  const reminders = JSON.parse(localStorage.getItem(REMINDERS_KEY) ?? '[]');
  const newReminder = {
    title,
    description,
    due_date,
    priority: normalizePriority(priority),
    completed: normalizeCompleted(completed),
  };
  reminders.push(newReminder);
  localStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
  window.dispatchEvent(new Event('user-reminders-changed'));
  return `Reminder created: ${title}.`;
}

function modifyReminder(title, description, due_date, priority, completed) {
  const reminders = JSON.parse(localStorage.getItem(REMINDERS_KEY) ?? '[]');
  const reminder = reminders.find((reminder) => reminder.title === title);
  if (reminder) {
    reminder.description = description;
    reminder.due_date = due_date;
    reminder.priority = normalizePriority(priority);
    reminder.completed = normalizeCompleted(completed);
  }
  localStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
  window.dispatchEvent(new Event('user-reminders-changed'));
  return `Reminder modified: ${title}.`;
}

function deleteReminder(title) {
  const requestedTitle = String(title ?? '').trim();
  let reminders = [];

  try {
    const parsed = JSON.parse(localStorage.getItem(REMINDERS_KEY) ?? '[]');
    reminders = Array.isArray(parsed) ? parsed : [];
  } catch {
    reminders = [];
  }

  const nextReminders = reminders.filter(
    (reminder) =>
      String(reminder?.title ?? '')
        .trim()
        .toLowerCase() !== requestedTitle.toLowerCase(),
  );

  if (nextReminders.length === reminders.length) {
    const titles = reminders
      .map((reminder) => reminder?.title)
      .filter(Boolean)
      .join(', ');
    return titles
      ? `No reminder titled "${requestedTitle}" was found. Current reminders: ${titles}.`
      : `No reminder titled "${requestedTitle}" was found.`;
  }

  localStorage.setItem(REMINDERS_KEY, JSON.stringify(nextReminders));
  window.dispatchEvent(new Event('user-reminders-changed'));
  return `Reminder deleted: ${requestedTitle}.`;
}
async function requestChat(messages) {
  const response = await fetch(CHAT_COMPLETIONS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: CHAT_MODEL,
      messages,
      tools: TOOLS,
      stream: false,
      temperature: 0.7,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data?.error?.message || `Request failed (${response.status})`,
    );
  }

  return data?.choices?.[0]?.message ?? {};
}

function Shelly() {
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState(loadHistory);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    const savedColor = localStorage.getItem(COLOR_KEY);
    if (savedColor && CSS.supports('color', savedColor)) {
      applyBackgroundColor(savedColor);
    }
  }, []);

  const handleSearch = async (event) => {
    event.preventDefault();
    const message = search.trim();
    if (!message || loading) return;

    const nextMessages = [...messages, { role: 'user', content: message }];
    setMessages(nextMessages);
    setSearch('');
    setLoading(true);
    setError('');

    try {
      const conversation = [
        { role: 'system', content: SYSTEM_PROMPT },
        ...nextMessages,
      ];
      let reply = '';

      for (let step = 0; step < 4; step += 1) {
        const assistantMessage = await requestChat(conversation);
        const toolCalls = assistantMessage.tool_calls ?? [];

        if (toolCalls.length === 0) {
          reply = assistantMessage.content ?? '';
          break;
        }

        conversation.push({
          role: 'assistant',
          content: assistantMessage.content ?? '',
          tool_calls: toolCalls,
        });

        for (const call of toolCalls) {
          const name = call.function?.name;
          const args = parseToolArguments(call.function?.arguments);
          const result =
            name === 'set_background_color'
              ? setBackgroundColor(args.color)
              : name === 'create_reminder'
                ? createReminder(
                    args.title,
                    args.description,
                    args.due_date,
                    args.priority,
                    args.completed,
                  )
                : name === 'modify_reminder'
                  ? modifyReminder(
                      args.title,
                      args.description,
                      args.due_date,
                      args.priority,
                      args.completed,
                    )
                  : name === 'delete_reminder'
                    ? deleteReminder(args.title)
                    : `Unknown tool: ${name}`;

          conversation.push({
            role: 'tool',
            tool_call_id: call.id,
            content: result,
          });
        }
      }

      setMessages([
        ...nextMessages,
        { role: 'assistant', content: reply || 'Done.' },
      ]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not reach the chat server.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="shelly" onSubmit={handleSearch}>
      {messages.length > 0 ? (
        <div className="shelly-history">
          {messages.map((item, index) => (
            <Text
              key={`${item.role}-${index}`}
              className="shelly-reply"
              role={item.role}
            >
              <strong>{item.role === 'user' ? '' : 'Shelly: '}</strong>
              {item.content}
            </Text>
          ))}
        </div>
      ) : null}
      <Input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search"
        disabled={loading}
      />
      <Button type="submit" disabled={loading || !search.trim()}>
        {loading ? 'Sending…' : 'Send'}
      </Button>
      {messages.length > 0 ? (
        <Button
          type="button"
          disabled={loading}
          onClick={() => {
            setMessages([]);
            setError('');
          }}
        >
          Clear history
        </Button>
      ) : null}
      {error ? <Text textType="error">{error}</Text> : null}
    </form>
  );
}

export default Shelly;
