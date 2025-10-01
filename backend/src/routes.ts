import { Router } from 'express';
import { store } from './state.js';

export const router = Router();

router.get('/polls/active', (_req, res) => {
	res.json(store.activePoll);
});

router.get('/polls/past', (_req, res) => {
	res.json(store.pastPolls);
});


