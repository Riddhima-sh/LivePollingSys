import React from 'react';

export const ProgressBar: React.FC<{ value: number }> = ({ value }) => {
	const pct = Math.max(0, Math.min(100, value));
	return (
		<div className="bar-light"><span style={{ width: `${pct}%` }} /></div>
	);
};


