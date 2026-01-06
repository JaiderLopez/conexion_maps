const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const ping = require('ping');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", // Allow all origins for dev simplicity
        methods: ["GET", "POST"]
    }
});

// Store targets in memory
// Structure: { id: string, name: string, ip: string, interval: number, lastStatus: 'unknown' | 'online' | 'offline', latency: number, timer: IntervalID }
let targets = [];

class PingManager {
    constructor() {
        this.pings = new Map(); // targetId -> intervalId
    }

    addTarget(target) {
        // Clear existing if any (update case)
        this.removeTarget(target.id);
        
        const runPing = async () => {
            try {
                const res = await ping.promise.probe(target.ip, {
                    timeout: 2,
                    extra: ['-n', '1'] // Windows specific count 1
                });
                
                const status = res.alive ? 'online' : 'offline';
                const latency = res.time;

                // Update internal state
                const t = targets.find(t => t.id === target.id);
                if (t) {
                    t.lastStatus = status;
                    t.latency = latency;
                }

                // Emit result
                io.emit('ping-result', {
                    id: target.id,
                    status: status,
                    latency: latency
                });
                
            } catch (err) {
                console.error(`Ping error for ${target.ip}:`, err);
                io.emit('ping-result', {
                    id: target.id,
                    status: 'offline', // Assume offline on error
                    latency: null
                });
            }
        };

        // Initial run
        runPing();

        // Schedule
        const intervalId = setInterval(runPing, target.interval * 1000);
        this.pings.set(target.id, intervalId);
        
        targets.push(target);
        // helper to keep array clean of duplicates if we just pushed
        // In a real app we'd manage this better, but for this demo:
        // (Removal happened at start, so push is safe)
    }

    removeTarget(targetId) {
        if (this.pings.has(targetId)) {
            clearInterval(this.pings.get(targetId));
            this.pings.delete(targetId);
        }
        targets = targets.filter(t => t.id !== targetId);
    }
}

const pingManager = new PingManager();

io.on('connection', (socket) => {
    console.log('Client connected');

    // Send initial state
    socket.emit('initial-targets', targets);

    socket.on('add-target', (data) => {
        // data: { id, name, ip, interval }
        console.log('Adding target:', data);
        pingManager.addTarget({
            ...data,
            lastStatus: 'unknown',
            latency: null
        });
        io.emit('target-added', data); // Broadcast to others
    });

    socket.on('remove-target', (targetId) => {
        console.log('Removing target:', targetId);
        pingManager.removeTarget(targetId);
        io.emit('target-removed', targetId);
    });

    socket.on('disconnect', () => {
        console.log('Client disconnected');
    });
});

const PORT = 3001;
server.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});
