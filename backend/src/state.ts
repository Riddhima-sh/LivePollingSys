import { Poll, Student, Vote } from './types.js';

export class InMemoryStore {
	students: Map<string, Student> = new Map();
	studentNames: Set<string> = new Set();
	activePoll: Poll | null = null;
	pastPolls: Poll[] = [];
	votesByPoll: Map<string, Map<string, Vote>> = new Map(); // pollId -> studentId -> vote

	resetActivePoll(): void {
		this.activePoll = null;
	}
}

export const store = new InMemoryStore();


