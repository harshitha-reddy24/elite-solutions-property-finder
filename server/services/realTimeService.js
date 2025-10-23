// server/services/realTimeService.js
const { Server } = require("socket.io");
let io; // Global variable to hold the Socket.IO server instance

/**
 * Initializes the Socket.IO server on the Express HTTP server.
 */
const initSocketServer = (httpServer) => {
    io = new Server(httpServer, {
        cors: {
            origin: "*", // Allow all origins for testing
            methods: ["GET", "POST"]
        }
    });

    io.on('connection', (socket) => {
        console.log(`[SOCKET] User connected: ${socket.id}`);

        socket.on('disconnect', () => {
            console.log(`[SOCKET] User disconnected: ${socket.id}`);
        });
    });
};

/**
 * Pushes a real-time update to all connected clients.
 */
const emitUpdate = (eventName, data) => {
    if (io) {
        // Broadcast the update to all connected clients
        io.emit(eventName, data); 
        console.log(`[SOCKET] Emitted update: ${eventName}`);
    }
};

module.exports = {
    initSocketServer,
    emitUpdate,
};