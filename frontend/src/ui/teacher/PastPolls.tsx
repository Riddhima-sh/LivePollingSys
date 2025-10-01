import React, { useEffect, useState } from 'react';

type Poll = {
  id: string; question: string; options: { id: string; label: string; votes: number }[]; createdAt: number; closed: boolean;
};

export const PastPolls: React.FC = () => {
  const [polls, setPolls] = useState<Poll[]>([]);
  useEffect(() => {
    fetch((import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000') + '/api/polls/past')
      .then((r) => r.json()).then(setPolls).catch(() => {});
  }, []);
  return (
    <div>
      <h3>Past Polls</h3>
      <ul>
        {polls.map((p) => (
          <li key={p.id}>
            <div>{p.question}</div>
            <ul>
              {p.options.map((o) => (
                <li key={o.id}>{o.label}: {o.votes}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
};


