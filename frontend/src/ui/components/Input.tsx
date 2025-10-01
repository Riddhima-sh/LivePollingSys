import React from 'react';

type Props = React.InputHTMLAttributes<HTMLInputElement> & { rightAdornment?: React.ReactNode };

export const Input: React.FC<Props> = ({ rightAdornment, className = '', ...rest }) => {
	return (
		<div className={["input-wrap", className].join(' ')}>
			<input className="input" {...rest} />
			{rightAdornment && <div className="input-adornment">{rightAdornment}</div>}
		</div>
	);
};


