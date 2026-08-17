const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const prisma = new PrismaClient();
const ML_SERVICE_URL = 'http://localhost:8000/predict';

// API Endpoints
app.get('/api/machines', async (req, res) => {
  const machines = await prisma.machine.findMany();
  res.json(machines);
});

app.get('/api/tickets', async (req, res) => {
  const tickets = await prisma.maintenanceTicket.findMany({
    include: { machine: true },
    orderBy: { createdAt: 'desc' }
  });
  res.json(tickets);
});

app.post('/api/machines', async (req, res) => {
  const machine = await prisma.machine.create({
    data: req.body
  });
  res.json(machine);
});

app.patch('/api/tickets/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const ticket = await prisma.maintenanceTicket.update({
      where: { id },
      data: { 
        status,
        resolvedAt: status === 'resolved' ? new Date() : null
      }
    });

    if (status === 'resolved') {
      await prisma.machine.update({
        where: { id: ticket.machineId },
        data: { status: 'active' }
      });
      io.emit('machineStatusUpdate', { machineId: ticket.machineId, status: 'active' });
    }

    res.json(ticket);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Socket.IO logic
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('sensorData', async (data) => {
    // data: { machineId, temperature, vibration, pressure }
    try {
      // 1. Call ML service
      const mlResponse = await axios.post(ML_SERVICE_URL, {
        temperature: data.temperature,
        vibration: data.vibration,
        pressure: data.pressure
      });
      
      const { isAnomaly, anomalyScore } = mlResponse.data;

      // 2. Save to DB
      const sensorRecord = await prisma.sensorData.create({
        data: {
          machineId: data.machineId,
          temperature: data.temperature,
          vibration: data.vibration,
          pressure: data.pressure,
          isAnomaly: isAnomaly,
          anomalyScore: anomalyScore
        }
      });

      // 3. Create ticket if anomaly
      if (isAnomaly) {
        await prisma.maintenanceTicket.create({
          data: {
            machineId: data.machineId,
            status: "open",
            description: "Anomaly detected by ML model. Inspect immediately.",
            priority: "critical"
          }
        });
        
        // Update machine status
        await prisma.machine.update({
          where: { id: data.machineId },
          data: { status: "maintenance" }
        });
        
        // Notify frontend about the alert
        io.emit('alert', { machineId: data.machineId, message: 'Anomaly detected! Ticket created.' });
      }

      // 4. Broadcast the enriched data to all dashboards
      io.emit('machineUpdate', {
        ...sensorRecord,
        machineId: data.machineId
      });

    } catch (error) {
      console.error('Error processing sensor data:', error.message);
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Node.js backend running on port ${PORT}`);
});
