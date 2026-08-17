import socketio
import time
import pandas as pd
import numpy as np
import random

sio = socketio.Client()

@sio.event
def connect():
    print("Connected to Node.js backend")

@sio.event
def disconnect():
    print("Disconnected from Node.js backend")

def stream_data():
    sio.connect('http://localhost:3001')
    
    np.random.seed()
    machine_id = "m1"
    
    try:
        count = 0
        while True:
            # Normal data
            temp = np.random.normal(loc=45.0, scale=1.0)
            vibration = np.random.normal(loc=2.5, scale=0.1)
            pressure = np.random.normal(loc=120.0, scale=2.0)
            
            # Inject anomaly every 15 seconds
            if count > 0 and count % 15 == 0:
                print("Injecting Anomaly!")
                pressure = np.random.normal(loc=60.0, scale=15.0)
                vibration = np.random.normal(loc=8.0, scale=2.0)
                
            data = {
                "machineId": machine_id,
                "temperature": float(temp),
                "vibration": float(vibration),
                "pressure": float(pressure)
            }
            
            sio.emit('sensorData', data)
            print(f"Sent: {data}")
            
            count += 1
            time.sleep(1)
            
    except KeyboardInterrupt:
        sio.disconnect()
    except Exception as e:
        print(f"Error: {e}")
        sio.disconnect()

if __name__ == '__main__':
    stream_data()
