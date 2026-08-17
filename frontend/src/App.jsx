import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { io } from 'socket.io-client';
import Sidebar from './components/Sidebar';
import Overview from './pages/Overview';
import MachineDetail from './pages/MachineDetail';
import Tickets from './pages/Tickets';

const SOCKET_URL = 'http://localhost:3001';

function App() {
  const [machines, setMachines] = useState([
    { id: 'm1', name: 'Hydraulic Press 135001', type: 'Hydraulic Press', status: 'active', telemetry: [] },
    { id: 'm2', name: 'CNC Lathe A4', type: 'CNC', status: 'active', telemetry: [] }
  ]);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    const newSocket = io(SOCKET_URL);

    newSocket.on('machineUpdate', (data) => {
      setMachines(prev => prev.map(m => {
        if (m.id === data.machineId) {
          const newTelemetry = [...m.telemetry, {
            time: new Date().toLocaleTimeString(),
            pressure: data.pressure,
            vibration: data.vibration,
            temperature: data.temperature
          }].slice(-30);
          return { ...m, telemetry: newTelemetry, status: data.isAnomaly ? 'maintenance' : m.status };
        }
        return m;
      }));
    });

    newSocket.on('alert', (alertData) => {
      setAlerts(prev => [...prev, alertData]);
    });

    newSocket.on('machineStatusUpdate', (data) => {
      setMachines(prev => prev.map(m => {
        if (m.id === data.machineId) {
          return { ...m, status: data.status };
        }
        return m;
      }));
    });

    return () => newSocket.close();
  }, []);

  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Overview machines={machines} alerts={alerts} />} />
            <Route path="/machine/:id" element={<MachineDetail machines={machines} />} />
            <Route path="/tickets" element={<Tickets />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
