const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

let stageState = {
  room: 'luminara-stage',
  status: 'idle', // 'idle' | 'playing' | 'halted'
  step: 'cover',  // 'cover' | 'intro' | 'thank_you'
  startedAt: null,
};

io.on('connection', (socket) => {
  socket.emit('stage:sync', stageState);

  socket.on('controller:start_sequence', () => {
    stageState = {
      ...stageState,
      status: 'playing',
      step: 'cover',
      startedAt: Date.now(),
    };
    io.emit('stage:command', { action: 'PLAY_SEQUENCE', state: stageState });
  });

  socket.on('stage:step_changed', ({ step, status }) => {
    stageState = { ...stageState, step, status };
    socket.broadcast.emit('stage:sync', stageState);
  });

  socket.on('controller:reset', () => {
    stageState = { ...stageState, status: 'idle', step: 'cover', startedAt: null };
    io.emit('stage:command', { action: 'RESET', state: stageState });
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Luminara Stage running at http://localhost:${PORT}`);
  console.log(`iPad Controller: http://<YOUR-IP>:${PORT}/controller.html`);
  console.log(`Big Screen Stage: http://<YOUR-IP>:${PORT}/stage.html`);
});
