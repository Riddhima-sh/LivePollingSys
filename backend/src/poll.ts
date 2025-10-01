import { v4 as uuid } from 'uuid';
import { Poll, PollOption, Vote } from './types.js';
import { store } from './state.js';

export function createPoll(question: string, optionLabels: string[], durationSeconds?: number): Poll {
	if (store.activePoll && !store.activePoll.closed) {
		throw new Error('An active poll is already running');
	}
	const options: PollOption[] = optionLabels.map((label) => ({ id: uuid(), label, votes: 0 }));
	const createdAt = Date.now();
	const closesAt = durationSeconds ? createdAt + durationSeconds * 1000 : undefined;
	const poll: Poll = {
		id: uuid(),
		question,
		options,
		createdAt,
		closesAt,
		closed: false
	};
	store.activePoll = poll;
	store.votesByPoll.set(poll.id, new Map());
	return poll;
}

export function closeActivePoll(): Poll | null {
	if (!store.activePoll) return null;
	store.activePoll.closed = true;
	store.pastPolls.unshift(store.activePoll);
	const closed = store.activePoll;
	store.resetActivePoll();
	return closed;
}

export function vote(pollId: string, studentId: string, optionId: string): Vote {
	const poll = store.activePoll;
	if (!poll || poll.id !== pollId || poll.closed) {
		throw new Error('No active poll');
	}
	if (poll.closesAt && Date.now() > poll.closesAt) {
		poll.closed = true;
		throw new Error('Poll has closed');
	}
	const votesForPoll = store.votesByPoll.get(pollId)!;
	if (votesForPoll.has(studentId)) {
		throw new Error('Student already voted');
	}
	const option = poll.options.find((o) => o.id === optionId);
	if (!option) throw new Error('Invalid option');
	option.votes += 1;
	const newVote: Vote = { pollId, studentId, optionId, createdAt: Date.now() };
	votesForPoll.set(studentId, newVote);
	return newVote;
}


