import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
import joblib
import os

def generate_synthetic_data(num_samples=10000):
    # Simulate normal operation data for an ISGEC Hydraulic Press Die Clamp
    np.random.seed(42)
    
    # Normal temperature (C)
    temp = np.random.normal(loc=45.0, scale=5.0, size=num_samples)
    
    # Normal vibration (mm/s)
    vibration = np.random.normal(loc=2.5, scale=0.5, size=num_samples)
    
    # Normal pressure (bar)
    pressure = np.random.normal(loc=120.0, scale=10.0, size=num_samples)
    
    df = pd.DataFrame({
        'temperature': temp,
        'vibration': vibration,
        'pressure': pressure
    })
    
    # Inject some anomalies (e.g. Die Clamp failure: pressure drop, vibration spike)
    num_anomalies = int(num_samples * 0.05)
    anomaly_indices = np.random.choice(df.index, num_anomalies, replace=False)
    
    df.loc[anomaly_indices, 'pressure'] = np.random.normal(loc=60.0, scale=15.0, size=num_anomalies) # sudden pressure drop
    df.loc[anomaly_indices, 'vibration'] = np.random.normal(loc=8.0, scale=2.0, size=num_anomalies) # sudden vibration spike
    
    return df

def train_model():
    print("Generating synthetic data...")
    df = generate_synthetic_data()
    
    print("Training Isolation Forest model...")
    # We expect about 5% anomalies
    model = IsolationForest(contamination=0.05, random_state=42)
    model.fit(df)
    
    # Save the model
    os.makedirs('models', exist_ok=True)
    joblib.dump(model, 'models/isolation_forest.joblib')
    print("Model saved to models/isolation_forest.joblib")

if __name__ == "__main__":
    train_model()
