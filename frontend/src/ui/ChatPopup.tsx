import React, { useEffect, useRef, useState } from 'react';
import { teacherSocket, studentSocket } from '@/lib/socket';

type Props = { role: 'teacher' | 'student' };

export const ChatPopup: React.FC<Props> = ({ role }) => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<{ from: string; text: string; at: number }[]>([]);
  const [text, setText] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const s = role === 'teacher' ? teacherSocket : studentSocket;
    const onMsg = (m: any) => setMessages((prev) => [...prev, m]);
    s.on('chat:message', onMsg);
    return () => s.off('chat:message', onMsg);
  }, [role]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages.length]);

  function send() {
    const trimmed = text.trim();
    if (!trimmed) return;
    const s = role === 'teacher' ? teacherSocket : studentSocket;
    s.emit('chat:message', { from: role, text: trimmed });
    setText('');
  }

  return (
    <div style={{ position: 'fixed', right: 24, bottom: 24 }}>
      <button onClick={() => setOpen((o) => !o)}>Chat</button>
      {open && (
        <div style={{ width: 300, height: 360, background: '#fff', border: '1px solid #ddd', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: 8, borderBottom: '1px solid #eee' }}>Class Chat</div>
          <div style={{ flex: 1, overflow: 'auto', padding: 8 }}>
            {messages.map((m, i) => (
              <div key={i} style={{ marginBottom: 6 }}>
                <strong>{m.from}:</strong> {m.text}
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <div style={{ padding: 8, borderTop: '1px solid #eee', display: 'flex', gap: 6 }}>
            <input style={{ flex: 1 }} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} />
            <button onClick={send}>Send</button>
          </div>
        </div>
      )}
    </div>
  );
};


