import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type PollOption = { id: string; label: string; votes: number };
export type Poll = {
	id: string;
	question: string;
	options: PollOption[];
	createdAt: number;
	closesAt?: number;
	closed: boolean;
};

type PollState = {
	activePoll: Poll | null;
	pastPolls: Poll[];
};

const initialState: PollState = {
	activePoll: null,
	pastPolls: []
};

const pollSlice = createSlice({
	name: 'poll',
	initialState,
	reducers: {
		setActivePoll(state, action: PayloadAction<Poll | null>) {
			state.activePoll = action.payload;
		},
		setPastPolls(state, action: PayloadAction<Poll[]>) {
			state.pastPolls = action.payload;
		},
		updateResults(state, action: PayloadAction<Poll>) {
			if (state.activePoll && state.activePoll.id === action.payload.id) {
				state.activePoll = action.payload;
			}
		}
	}
});

export const { setActivePoll, setPastPolls, updateResults } = pollSlice.actions;
export default pollSlice.reducer;


