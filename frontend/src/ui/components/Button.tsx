import React from 'react';

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
	variant?: 'primary' | 'secondary' | 'ghost';
	size?: 'sm' | 'md';
};

export const Button: React.FC<Props> = ({ variant = 'primary', size = 'md', children, className = '', ...rest }) => {
	const cls = [
		'btn',
		variant === 'secondary' ? 'btn-secondary' : '',
		variant === 'ghost' ? 'btn-ghost' : '',
		size === 'sm' ? 'btn-sm' : 'btn-md',
		className
	].filter(Boolean).join(' ');
	return <button className={cls} {...rest}>{children}</button>;
};


