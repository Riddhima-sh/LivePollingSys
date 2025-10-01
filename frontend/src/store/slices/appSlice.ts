import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type Role = 'teacher' | 'student' | null;

type AppState = {
	role: Role;
	studentId?: string;
	studentName?: string;
};

const initialState: AppState = {
	role: null
};

const appSlice = createSlice({
	name: 'app',
	initialState,
	reducers: {
		setRole(state, action: PayloadAction<Role>) {
			state.role = action.payload;
		},
		setStudent(state, action: PayloadAction<{ id: string; name: string }>) {
			state.studentId = action.payload.id;
			state.studentName = action.payload.name;
		}
	}
});

export const { setRole, setStudent } = appSlice.actions;
export default appSlice.reducer;


