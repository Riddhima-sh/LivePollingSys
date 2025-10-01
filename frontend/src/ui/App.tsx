import React from 'react';
import { useAppSelector } from './hooks';
import { Landing } from './Landing';
import { TeacherDashboard } from './teacher/TeacherDashboard';
import { StudentDashboard } from './student/StudentDashboard';

export const App: React.FC = () => {
	const role = useAppSelector((s) => s.app.role);
	if (role === 'teacher') return <TeacherDashboard />;
	if (role === 'student') return <StudentDashboard />;
	return <Landing />;
};


