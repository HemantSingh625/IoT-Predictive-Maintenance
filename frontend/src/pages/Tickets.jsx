import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Clock, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

const containerVars = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVars = {
  hidden: { opacity: 0, x: -20 },
  show: { opacity: 1, x: 0, transition: { duration: 0.3 } }
};

const API_URL = 'http://localhost:3001/api';

export default function Tickets() {
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const res = await axios.get(`${API_URL}/tickets`);
      setTickets(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const markResolved = async (id) => {
    try {
       await axios.patch(`${API_URL}/tickets/${id}`, { status: 'resolved' });
       fetchTickets();
    } catch (e) {
       console.error(e);
       // Optimistic update if backend not ready yet
       setTickets(prev => prev.map(t => t.id === id ? { ...t, status: 'resolved' } : t));
    }
  };

  const openTickets = tickets.filter(t => t.status === 'open' || t.status === 'critical');
  const resolvedTickets = tickets.filter(t => t.status === 'resolved');

  return (
    <motion.div 
      className="container"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <header className="page-header">
        <h1 className="page-title">Maintenance Tickets</h1>
        <p style={{color: 'var(--text-muted)'}}>Manage automated anomaly alerts and maintenance tasks.</p>
      </header>

      <div className="kanban-board">
        <motion.div className="kanban-column" variants={containerVars} initial="hidden" animate="show">
          <div className="kanban-header">
            Open Alerts ({openTickets.length})
          </div>
          {openTickets.map(ticket => (
            <motion.div variants={itemVars} className="ticket-card" key={ticket.id}>
              <div style={{display: 'flex', justifyContent: 'space-between'}}>
                 <div className="ticket-title">{ticket.machine?.name || ticket.machineId}</div>
                 <span className="status-badge status-offline">Critical</span>
              </div>
              <div className="ticket-desc">{ticket.description}</div>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                 <span style={{color: 'var(--text-muted)', fontSize: '0.75rem', display: 'flex', gap: '0.25rem', alignItems: 'center'}}>
                    <Clock size={12} /> {new Date(ticket.createdAt).toLocaleString()}
                 </span>
                 <button className="btn" onClick={() => markResolved(ticket.id)}>Resolve</button>
              </div>
            </motion.div>
          ))}
          {openTickets.length === 0 && <div style={{color: 'var(--text-muted)'}}>No active alerts.</div>}
        </motion.div>

        <motion.div className="kanban-column" variants={containerVars} initial="hidden" animate="show">
          <div className="kanban-header">
            Resolved ({resolvedTickets.length})
          </div>
          {resolvedTickets.map(ticket => (
            <motion.div variants={itemVars} className="ticket-card" key={ticket.id} style={{opacity: 0.7}}>
              <div style={{display: 'flex', justifyContent: 'space-between'}}>
                 <div className="ticket-title">{ticket.machine?.name || ticket.machineId}</div>
                 <span className="status-badge status-active"><CheckCircle2 size={14} style={{display: 'inline', marginBottom: '-2px'}}/> Done</span>
              </div>
              <div className="ticket-desc">{ticket.description}</div>
              <div style={{color: 'var(--text-muted)', fontSize: '0.75rem'}}>
                 Created: {new Date(ticket.createdAt).toLocaleDateString()}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
}
