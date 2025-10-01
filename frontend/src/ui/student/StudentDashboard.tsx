import React, { useEffect, useMemo, useState } from "react";
import { studentSocket } from "@/lib/socket";
import { useAppDispatch, useAppSelector } from "../hooks";
import { setActivePoll, updateResults } from "@/store/slices/pollSlice";
import { setStudent } from "@/store/slices/appSlice";
import { ChatPopup } from "../ChatPopup";

export const StudentDashboard: React.FC = () => {
  const dispatch = useAppDispatch();
  const poll = useAppSelector((s) => s.poll.activePoll);
  const student = useAppSelector((s) => ({
    id: s.app.studentId,
    name: s.app.studentName,
  }));
  const [nameInput, setNameInput] = useState("");
  const [voteSubmitted, setVoteSubmitted] = useState(false);

  useEffect(() => {
    studentSocket.connect();
    studentSocket.on("state:init", (state) => {
      dispatch(setActivePoll(state.activePoll ?? null));
    });
    studentSocket.on("poll:opened", (p) => {
      setVoteSubmitted(false);
      dispatch(setActivePoll(p));
    });
    studentSocket.on("poll:closed", (_p) => dispatch(setActivePoll(null)));
    studentSocket.on("results:update", (p) => dispatch(updateResults(p)));
    return () => {
      studentSocket.removeAllListeners();
      studentSocket.disconnect();
    };
  }, [dispatch]);

  const remainingSeconds = useMemo(() => {
    if (!poll?.closesAt) return undefined;
    const diff = Math.max(0, Math.floor((poll.closesAt - Date.now()) / 1000));
    return diff;
  }, [poll?.closesAt]);

  function join() {
    const name = nameInput.trim();
    if (!name) return;
    studentSocket.emit("student:join", name, (resp: any) => {
      if (resp.ok) dispatch(setStudent({ id: resp.id, name }));
      else alert(resp.reason);
    });
  }

  function vote(optionId: string) {
    if (!student.id || !poll) return;
    if (remainingSeconds !== undefined && remainingSeconds <= 0) return;
    studentSocket.emit(
      "vote:submit",
      { pollId: poll.id, optionId },
      (resp: any) => {
        if (resp.ok) setVoteSubmitted(true);
        else alert(resp.reason);
      }
    );
  }

  if (!student.id) {
    return (
      <div className="container">
        <div className="card" style={{ maxWidth: 520, margin: "40px auto" }}>
          <h2 className="title">Student</h2>
          <div className="stack">
            <input
              className="input"
              placeholder="Enter your name"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
            />
            <button className="btn" onClick={join}>
              Join
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <h2 className="title">Welcome, {student.name}</h2>
      {!poll ? (
        <div className="card">No active poll. Waiting...</div>
      ) : (
        <div className="grid">
          <div className="card">
            <h3 className="title" style={{ fontSize: 18 }}>
              {poll.question}
            </h3>
            {poll.closesAt && (
              <div className="sub">Time left: {remainingSeconds}s</div>
            )}
            {!voteSubmitted ? (
              <div className="stack" style={{ marginTop: 12 }}>
                {poll.options.map((o) => (
                  <button key={o.id} className="btn" onClick={() => vote(o.id)}>
                    {o.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="stack" style={{ marginTop: 12 }}>
                {poll.options.map((o) => (
                  <div key={o.id}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 14,
                      }}
                    >
                      <span>{o.label}</span>
                      <span className="sub">{o.votes} votes</span>
                    </div>
                    <div className="bar">
                      <span
                        style={{
                          width: `${Math.max(
                            1,
                            (o.votes /
                              Math.max(
                                1,
                                poll.options.reduce((a, b) => a + b.votes, 0)
                              )) *
                              100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
      <div className="chat-toggle">
        <ChatPopup role="student" />
      </div>
    </div>
  );
};
