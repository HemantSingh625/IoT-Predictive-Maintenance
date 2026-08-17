import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

const containerVars = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVars = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } }
};

export default function Overview({ machines, alerts }) {
  const navigate = useNavigate();

  return (
    <motion.div 
      className="container"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <header className="page-header">
        <h1 className="page-title">Fleet Overview</h1>
        <p style={{color: 'var(--text-muted)'}}>Monitor the health and live status of all factory machines.</p>
      </header>

      {alerts.length > 0 && (
        <div className="alert-banner">
          <AlertTriangle className="alert-icon" />
          <div>
            <strong>Critical Alert</strong>
            <p>Recent anomaly detected on {alerts[alerts.length-1].machineId}. Maintenance ticket generated.</p>
          </div>
        </div>
      )}

      <motion.div className="card-grid" variants={containerVars} initial="hidden" animate="show">
        {machines.map(machine => (
          <motion.div variants={itemVars} className="card clickable" key={machine.id} onClick={() => navigate(`/machine/${machine.id}`)}>
            <div className="card-header">
              <h2 className="card-title">{machine.name}</h2>
              <span className={`status-badge status-${machine.status}`}>
                {machine.status}
              </span>
            </div>
            
            <div className="metric-row">
              <span className="metric-label">Type</span>
              <span className="metric-value">{machine.type}</span>
            </div>

            {machine.telemetry.length > 0 && (
              <>
                <div className="metric-row">
                  <span className="metric-label">Live Pressure</span>
                  <span className="metric-value">
                    {machine.telemetry[machine.telemetry.length-1].pressure.toFixed(1)} bar
                  </span>
                </div>
                
                <div style={{height: '60px', marginTop: '1rem'}}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={machine.telemetry}>
                      <Line type="monotone" dataKey="pressure" stroke="#3b82f6" dot={false} strokeWidth={2} isAnimationActive={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}
            
            {machine.telemetry.length === 0 && (
              <div style={{marginTop: '2rem', color: 'var(--text-muted)', textAlign: 'center', fontSize: '0.875rem'}}>
                Waiting for telemetry data...
              </div>
            )}
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}
