import { configureStore } from '@reduxjs/toolkit';
import appReducer from './slices/appSlice';
import pollReducer from './slices/pollSlice';
import studentsReducer from './slices/studentsSlice';

export const store = configureStore({
	reducer: {
		app: appReducer,
		poll: pollReducer,
		students: studentsReducer
	}
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;


