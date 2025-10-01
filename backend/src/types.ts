export type Student = {
	 id: string;
	 name: string;
};

export type PollOption = {
	 id: string;
	 label: string;
	 votes: number;
};

export type Poll = {
	 id: string;
	 question: string;
	 options: PollOption[];
	 createdAt: number;
	 closesAt?: number; // epoch ms
	 closed: boolean;
};

export type Vote = {
	 pollId: string;
	 studentId: string;
	 optionId: string;
	 createdAt: number;
};


