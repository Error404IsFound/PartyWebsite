import { Button } from '../Button';
import Input from '../Input/Input';
import Text from '../Text/Text';
import './Shelly.css';
import { useEffect, useState } from 'react';

const CHAT_COMPLETIONS_URL = '/v1/chat/completions';
const CHAT_MODEL = 'google/gemma-4-26b-a4b-qat';
const STORAGE_KEY = 'shelly-chat-history';
const COLOR_KEY = 'shelly-background-color';
const SYSTEM_PROMPT =
  'You are a helpful secretary named Shelly that can answer questions and help with tasks. When the user asks to change the page background, call set_background_color. Do not claim the color changed unless the tool result says it did.';

const TOOLS = [
  {
    type: 'function',
    function: {
      name: 'set_background_color',
      description:
        'Change the background color of the Shelly page. Use a CSS color such as a name, hex code, or rgb value.',
      parameters: {
        type: 'object',
        properties: {
          color: {
            type: 'string',
            description:
              'The CSS color to apply, for example "lightblue" or "#1d4ed8".',
          },
        },
        required: ['color'],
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
            <Text key={`${item.role}-${index}`} className="shelly-reply">
              <strong>{item.role === 'user' ? 'You' : 'Shelly'}</strong>
              {': '}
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
