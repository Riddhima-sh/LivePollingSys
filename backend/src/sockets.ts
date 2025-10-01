import { Server, Socket } from 'socket.io';
import { store } from './state.js';
import { createPoll, closeActivePoll, vote } from './poll.js';
import { v4 as uuid } from 'uuid';

let activePollTimer: NodeJS.Timeout | null = null;

export function registerSockets(io: Server) {
	const teacher = io.of('/teacher');
	const student = io.of('/student');

	teacher.on('connection', (socket: Socket) => {
		socket.emit('state:init', {
			activePoll: store.activePoll,
			pastPolls: store.pastPolls,
			students: Array.from(store.students.values())
		});

		socket.on('poll:create', (payload: { question: string; options: string[]; durationSeconds?: number }) => {
			try {
				const poll = createPoll(payload.question, payload.options, payload.durationSeconds);
				teacher.emit('poll:opened', poll);
				student.emit('poll:opened', poll);
				// Schedule auto-close if duration specified
				if (activePollTimer) {
					clearTimeout(activePollTimer);
					activePollTimer = null;
				}
				if (poll.closesAt) {
					const delay = Math.max(0, poll.closesAt - Date.now());
					activePollTimer = setTimeout(() => {
						const closed = closeActivePoll();
						if (closed) {
							io.of('/teacher').emit('poll:closed', closed);
							io.of('/student').emit('poll:closed', closed);
						}
						activePollTimer = null;
					}, delay);
				}
			} catch (e: any) {
				socket.emit('error:user', e.message);
			}
		});

		socket.on('poll:close', () => {
			const closed = closeActivePoll();
			if (closed) {
				teacher.emit('poll:closed', closed);
				student.emit('poll:closed', closed);
			}
			if (activePollTimer) {
				clearTimeout(activePollTimer);
				activePollTimer = null;
			}
		});

		socket.on('student:remove', (studentId: string) => {
			const s = store.students.get(studentId);
			if (!s) return;
			store.students.delete(studentId);
			store.studentNames.delete(s.name);
			student.emit('student:removed', studentId);
			teacher.emit('students:update', Array.from(store.students.values()));
		});

		// Simple chat relay teacher<->students
		socket.on('chat:message', (msg: { from: 'teacher'; text: string }) => {
			const payload = { from: 'teacher', text: msg.text, at: Date.now() };
			teacher.emit('chat:message', payload);
			student.emit('chat:message', payload);
		});
	});

	student.on('connection', (socket: Socket) => {
		socket.on('student:join', (name: string, ack?: (resp: { ok: boolean; reason?: string; id?: string }) => void) => {
			if (!name || store.studentNames.has(name)) {
				ack && ack({ ok: false, reason: 'Name already taken or invalid' });
				return;
			}
			const id = uuid();
			store.students.set(id, { id, name });
			store.studentNames.add(name);
			socket.data.studentId = id;
			ack && ack({ ok: true, id });
			// send current state
			socket.emit('state:init', { activePoll: store.activePoll });
			// notify teacher list
			io.of('/teacher').emit('students:update', Array.from(store.students.values()));
		});

		socket.on('vote:submit', (payload: { pollId: string; optionId: string }, ack?: (resp: { ok: boolean; reason?: string }) => void) => {
			const studentId = socket.data.studentId as string | undefined;
			if (!studentId) {
				ack && ack({ ok: false, reason: 'Not joined' });
				return;
			}
			try {
				vote(payload.pollId, studentId, payload.optionId);
				ack && ack({ ok: true });
				// broadcast updated results
				const poll = store.activePoll;
				if (poll) {
					io.of('/teacher').emit('results:update', poll);
					io.of('/student').emit('results:update', poll);
				}
			} catch (e: any) {
				ack && ack({ ok: false, reason: e.message });
			}
		});

		socket.on('disconnect', () => {
			const studentId = socket.data.studentId as string | undefined;
			if (!studentId) return;
			const s = store.students.get(studentId);
			if (s) {
				store.studentNames.delete(s.name);
				store.students.delete(studentId);
				io.of('/teacher').emit('students:update', Array.from(store.students.values()));
			}
		});

		// Chat from student
		socket.on('chat:message', (msg: { from: 'student'; text: string }) => {
			const studentId = socket.data.studentId as string | undefined;
			if (!studentId) return;
			const s = store.students.get(studentId);
			const payload = { from: s ? s.name : 'student', text: msg.text, at: Date.now() };
			io.of('/teacher').emit('chat:message', payload);
			io.of('/student').emit('chat:message', payload);
		});
	});
}


