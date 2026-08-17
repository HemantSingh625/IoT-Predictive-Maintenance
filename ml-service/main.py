from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import joblib
import pandas as pd
import os

app = FastAPI(title="ML Predictive Maintenance API")

# Load model
MODEL_PATH = 'models/isolation_forest.joblib'
if os.path.exists(MODEL_PATH):
    model = joblib.load(MODEL_PATH)
else:
    model = None

class SensorData(BaseModel):
    temperature: float
    vibration: float
    pressure: float

@app.post("/predict")
def predict_anomaly(data: SensorData):
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded. Train the model first.")
    
    # Format data for prediction
    df = pd.DataFrame([{
        'temperature': data.temperature,
        'vibration': data.vibration,
        'pressure': data.pressure
    }])
    
    # IsolationForest returns -1 for anomaly, 1 for normal
    prediction = model.predict(df)[0]
    
    # Get anomaly score (lower is more anomalous)
    score = model.decision_function(df)[0]
    
    is_anomaly = bool(prediction == -1)
    
    return {
        "isAnomaly": is_anomaly,
        "anomalyScore": float(score)
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
