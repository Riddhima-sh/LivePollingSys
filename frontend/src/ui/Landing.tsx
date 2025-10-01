import React from 'react';
import { useAppDispatch } from './hooks';
import { setRole } from '@/store/slices/appSlice';

export const Landing: React.FC = () => {
	const dispatch = useAppDispatch();
	const [choice, setChoice] = React.useState<'teacher' | 'student' | null>(null);
	function continueClick() {
		if (choice) dispatch(setRole(choice));
	}
	return (
		<div className="container" style={{ display: 'grid', placeItems: 'center', height: '100vh' }}>
			<div className="card-light" style={{ maxWidth: 680, width: '100%', textAlign: 'center', padding: 32 }}>
				<div className="badge">Intervue Poll</div>
				<h1 className="hero">Welcome to the <strong>Live Polling System</strong></h1>
				<p className="sub" style={{ marginTop: 6 }}>Please select the role that best describes you to begin using the live polling system</p>
				<div className="role-grid">
					<div className={["role-card", choice==='student'? 'active':''].join(' ')} onClick={() => setChoice('student')}>
						<div className="role-title">I'm a Student</div>
						<div className="role-desc">Submit answers and view live poll results in real-time.</div>
					</div>
					<div className={["role-card", choice==='teacher'? 'active':''].join(' ')} onClick={() => setChoice('teacher')}>
						<div className="role-title">I'm a Teacher</div>
						<div className="role-desc">Create polls, manage questions, and monitor responses in real-time.</div>
					</div>
				</div>
				<div style={{ marginTop: 18 }}>
					<button disabled={!choice} className="btn" onClick={continueClick}>Continue</button>
				</div>
			</div>
		</div>
	);
};


