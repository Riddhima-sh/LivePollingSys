import express, { Request, Response } from 'express';
import * as http from 'http';
import { Server } from 'socket.io';
import { registerSockets } from './sockets.js';
import cors from 'cors';
import { router } from './routes.js';

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api', router);

const server = http.createServer(app);
const io = new Server(server, {
	cors: {
		origin: '*'
	}
});

registerSockets(io);

// Simple health
app.get('/health', (_req: Request, res: Response) => {
	res.json({ status: 'ok' });
});

// Namespaces
const teacherNamespace = io.of('/teacher');
const studentNamespace = io.of('/student');

teacherNamespace.on('connection', (socket) => {
	console.log('Teacher connected', socket.id);
	socket.on('disconnect', () => {
		console.log('Teacher disconnected', socket.id);
	});
});

studentNamespace.on('connection', (socket) => {
	console.log('Student connected', socket.id);
	socket.on('disconnect', () => {
		console.log('Student disconnected', socket.id);
	});
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
	console.log(`Backend listening on :${PORT}`);
});


