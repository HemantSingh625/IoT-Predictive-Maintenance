import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { ArrowLeft, RefreshCw, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { motion } from 'framer-motion';

export default function MachineDetail({ machines }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const machine = machines.find(m => m.id === id);

  if (!machine) {
    return <div className="container">Machine not found.</div>;
  }

  const handleReset = async () => {
    try {
      const res = await axios.get(`http://localhost:3001/api/tickets`);
      const openTicket = res.data.find(t => t.machineId === machine.id && (t.status === 'open' || t.status === 'critical'));
      
      if (openTicket) {
        await axios.patch(`http://localhost:3001/api/tickets/${openTicket.id}`, { status: 'resolved' });
        alert("Machine reset. Alerts cleared.");
      } else {
        alert("Machine is already active or no open tickets found.");
      }
    } catch (e) {
      console.error(e);
      alert("Error resetting machine.");
    }
  };

  return (
    <motion.div 
      className="container"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <header className="page-header" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div>
          <button className="btn-outline" style={{display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '1rem', border: 'none', padding: 0}} onClick={() => navigate(-1)}>
            <ArrowLeft size={16} /> Back to Overview
          </button>
          <h1 className="page-title">{machine.name}</h1>
          <p style={{color: 'var(--text-muted)'}}>{machine.type} • ID: {machine.id}</p>
        </div>
        <div style={{display: 'flex', gap: '1rem', alignItems: 'center'}}>
           <span className={`status-badge status-${machine.status}`} style={{fontSize: '1rem', padding: '0.5rem 1rem'}}>
             {machine.status}
           </span>
           <button className="btn" style={{display: 'flex', gap: '0.5rem', alignItems: 'center'}} onClick={handleReset}>
             <RefreshCw size={16} /> Reset Machine
           </button>
        </div>
      </header>

      {machine.status === 'maintenance' && (
         <div className="alert-banner" style={{marginBottom: '2rem'}}>
           <AlertCircle className="alert-icon" />
           <div>
             <strong>Machine Fault Detected</strong>
             <p>A critical anomaly (e.g. pressure drop and high vibration) was detected by the ML isolation forest model. Please inspect the hydraulic systems.</p>
           </div>
         </div>
      )}

      <div style={{display: 'grid', gap: '1.5rem'}}>
        <motion.div className="card" initial={{opacity: 0, scale: 0.95}} animate={{opacity: 1, scale: 1}} transition={{duration: 0.4, delay: 0.1}}>
          <h3 className="card-title" style={{marginBottom: '1rem'}}>Live Pressure & Vibration</h3>
          <div style={{height: '300px'}}>
             {machine.telemetry.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={machine.telemetry}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="time" stroke="#94a3b8" />
                    <YAxis yAxisId="left" stroke="#3b82f6" />
                    <YAxis yAxisId="right" orientation="right" stroke="#f59e0b" />
                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc' }} />
                    <Line yAxisId="left" type="monotone" dataKey="pressure" stroke="#3b82f6" dot={false} strokeWidth={2} isAnimationActive={false} />
                    <Line yAxisId="right" type="monotone" dataKey="vibration" stroke="#f59e0b" dot={false} strokeWidth={2} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
             ) : (
               <div style={{color: 'var(--text-muted)', textAlign: 'center', paddingTop: '4rem'}}>Awaiting telemetry...</div>
             )}
          </div>
        </motion.div>

        <motion.div className="card" initial={{opacity: 0, scale: 0.95}} animate={{opacity: 1, scale: 1}} transition={{duration: 0.4, delay: 0.2}}>
          <h3 className="card-title" style={{marginBottom: '1rem'}}>Temperature Profile</h3>
          <div style={{height: '200px'}}>
             {machine.telemetry.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={machine.telemetry}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="time" hide />
                    <YAxis domain={['auto', 'auto']} stroke="#94a3b8" />
                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc' }} />
                    <Area type="monotone" dataKey="temperature" stroke="#10b981" fill="#10b981" fillOpacity={0.2} isAnimationActive={false} />
                  </AreaChart>
                </ResponsiveContainer>
             ) : (
               <div style={{color: 'var(--text-muted)', textAlign: 'center', paddingTop: '2rem'}}>Awaiting telemetry...</div>
             )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
