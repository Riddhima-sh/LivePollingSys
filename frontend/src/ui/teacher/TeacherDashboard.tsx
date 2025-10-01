import React, { useEffect, useState } from "react";
import { teacherSocket } from "@/lib/socket";
import { useAppDispatch, useAppSelector } from "../hooks";
import {
  setActivePoll,
  setPastPolls,
  updateResults,
} from "@/store/slices/pollSlice";
import { setStudents } from "@/store/slices/studentsSlice";
import { PastPolls } from "./PastPolls";
import { ChatPopup } from "../ChatPopup";

export const TeacherDashboard: React.FC = () => {
  const dispatch = useAppDispatch();
  const poll = useAppSelector((s) => s.poll.activePoll);
  const students = useAppSelector((s) => s.students.list);
  const [q, setQ] = useState("");
  const [opts, setOpts] = useState<string[]>(["", ""]);
  const [duration, setDuration] = useState<number | "">("");

  useEffect(() => {
    teacherSocket.connect();
    teacherSocket.on("state:init", (state) => {
      dispatch(setActivePoll(state.activePoll ?? null));
      dispatch(setPastPolls(state.pastPolls ?? []));
      dispatch(setStudents(state.students ?? []));
    });
    teacherSocket.on("poll:opened", (p) => dispatch(setActivePoll(p)));
    teacherSocket.on("poll:closed", (_p) => dispatch(setActivePoll(null)));
    teacherSocket.on("results:update", (p) => dispatch(updateResults(p)));
    teacherSocket.on("students:update", (list) => dispatch(setStudents(list)));
    return () => {
      teacherSocket.removeAllListeners();
      teacherSocket.disconnect();
    };
  }, [dispatch]);

  function setOption(index: number, value: string) {
    setOpts((prev) => prev.map((o, i) => (i === index ? value : o)));
  }

  function addOption() {
    setOpts((prev) => [...prev, ""]);
  }

  function createPoll() {
    const clean = opts.map((o) => o.trim()).filter(Boolean);
    if (!q.trim() || clean.length < 2) return;
    teacherSocket.emit("poll:create", {
      question: q.trim(),
      options: clean,
      durationSeconds: duration === "" ? undefined : Number(duration),
    });
  }

  function closePoll() {
    teacherSocket.emit("poll:close");
  }

  function removeStudent(id: string) {
    teacherSocket.emit("student:remove", id);
  }

  return (
    <>
      <div className="container">
        <h2 className="title">Teacher <span className="pill">Live</span></h2>
        {!poll ? (
          <div className="grid">
            <div className="card stack">
              <input className="input" placeholder="Question" value={q} onChange={(e) => setQ(e.target.value)} />
              {opts.map((o, i) => (
                <input key={i} className="input" placeholder={`Option ${i + 1}`} value={o} onChange={(e) => setOption(i, e.target.value)} />
              ))}
              <button className="btn secondary" onClick={addOption}>Add option</button>
              <input className="input" type="number" placeholder="Duration (sec) optional" value={duration} onChange={(e) => setDuration(e.target.value === '' ? '' : Number(e.target.value))} />
              <button className="btn" onClick={createPoll}>Create Poll</button>
            </div>
            <div className="card">
              <h3 className="sub">Students</h3>
              <ul className="list">
                {students.map((s) => (
                  <li key={s.id}>{s.name} <button className="btn secondary" onClick={() => removeStudent(s.id)}>Remove</button></li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="grid">
            <div className="card">
              <h3 className="title" style={{ fontSize: 18 }}>{poll.question}</h3>
              <div className="stack">
                {poll.options.map((o) => (
                  <div key={o.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                      <span>{o.label}</span>
                      <span className="sub">{o.votes} votes</span>
                    </div>
                    <div className="bar"><span style={{ width: `${Math.max(1, (o.votes / Math.max(1, poll.options.reduce((a,b)=>a+b.votes,0))) * 100)}%` }} /></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="card">
              <h3 className="sub">Controls</h3>
              <button className="btn" onClick={closePoll}>Close Poll</button>
            </div>
          </div>
        )}

        <h3>Students</h3>
        <ul>
          {students.map((s) => (
            <li key={s.id}>
              {s.name}{" "}
              <button onClick={() => removeStudent(s.id)}>Remove</button>
            </li>
          ))}
        </ul>
      </div>
      <div className="container section"><PastPolls /></div>
      <div className="chat-toggle"><ChatPopup role="teacher" /></div>
    </>
  );
};
