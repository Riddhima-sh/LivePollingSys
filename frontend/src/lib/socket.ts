import { io, Socket } from 'socket.io-client';

const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';

export const teacherSocket: Socket = io(`${backendUrl}/teacher`, { autoConnect: false });
export const studentSocket: Socket = io(`${backendUrl}/student`, { autoConnect: false });


