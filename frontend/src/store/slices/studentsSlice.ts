import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type Student = { id: string; name: string };

type StudentsState = {
	list: Student[];
};

const initialState: StudentsState = {
	list: []
};

const studentsSlice = createSlice({
	name: 'students',
	initialState,
	reducers: {
		setStudents(state, action: PayloadAction<Student[]>) {
			state.list = action.payload;
		}
	}
});

export const { setStudents } = studentsSlice.actions;
export default studentsSlice.reducer;


