# ============================================
# 🚀 Enterprise Fraud Detection Backend
# ============================================

from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import os
import sqlite3
from datetime import datetime
import logging

# ============================================
# 🔹 App Setup
# ============================================

app = Flask(__name__)
CORS(app)

DATABASE = "transactions.db"

logging.basicConfig(level=logging.INFO)

# ============================================
# 🔹 Load ML Model
# ============================================

model_path = os.path.join(os.path.dirname(__file__), 'model.pkl')

try:
    model = joblib.load(model_path)
    logging.info("✅ Model loaded successfully.")
except Exception as e:
    model = None
    logging.error(f"❌ Error loading model: {e}")

# ============================================
# 🔹 Database Connection
# ============================================

def get_db_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

# ============================================
# 🔹 Initialize Database
# ============================================

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            amount REAL,
            type TEXT,
            oldbalanceOrg REAL,
            newbalanceOrig REAL,
            oldbalanceDest REAL,
            newbalanceDest REAL,
            hour REAL,
            device REAL,
            location REAL,
            frequency REAL,
            prediction TEXT,
            probability REAL,
            risk_score REAL,
            timestamp TEXT
        )
    """)

    conn.commit()
    conn.close()

init_db()

# ============================================
# 🔹 Health Check API
# ============================================

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        "status": "running",
        "timestamp": datetime.now().isoformat()
    })

# ============================================
# 🔹 Prediction API
# ============================================

@app.route('/predict', methods=['POST'])
def predict():

    if not model:
        return jsonify({
            "status": "error",
            "message": "Machine learning model not found."
        }), 500

    try:
        data = request.json
        logging.info(f"Incoming transaction: {data}")

        # ===============================
        # 🔹 Input Validation
        # ===============================

        required_fields = [
            "amount", "type",
            "oldbalanceOrg", "newbalanceOrig",
            "oldbalanceDest", "newbalanceDest",
            "hour", "device", "location", "frequency"
        ]

        for field in required_fields:
            if field not in data:
                return jsonify({
                    "status": "error",
                    "message": f"Missing field: {field}"
                }), 400

        # ===============================
        # 🔹 Feature Processing
        # ===============================

        type_mapping = {
            'PAYMENT': 1,
            'TRANSFER': 2,
            'CASH_OUT': 3,
            'CASH_IN': 4,
            'DEBIT': 5
        }

        type_numeric = type_mapping.get(data['type'], 1)

        hour = float(data['hour'])
        device = float(data['device'])
        location = float(data['location'])
        frequency = float(data['frequency'])

        input_data = pd.DataFrame([{
            'amount': float(data['amount']),
            'type': type_numeric,
            'oldbalanceOrg': float(data['oldbalanceOrg']),
            'newbalanceOrig': float(data['newbalanceOrig']),
            'oldbalanceDest': float(data['oldbalanceDest']),
            'newbalanceDest': float(data['newbalanceDest']),
            'hour': hour,
            'device': device,
            'location': location,
            'frequency': frequency
        }])

        # ===============================
        # 🔹 ML Prediction
        # ===============================

        prediction_num = int(model.predict(input_data)[0])
        probability = float(model.predict_proba(input_data)[0][1])

        prediction_text = "Fraud ❌" if prediction_num == 1 else "Not Fraud ✅"

        # ===============================
        # 🔹 Risk Score Engine
        # ===============================

        risk_score = 0

        if float(data['amount']) > 50000:
            risk_score += 30
        if hour < 5:
            risk_score += 20
        if location == 1:
            risk_score += 40
        if frequency > 5:
            risk_score += 25
        if device == 2:
            risk_score += 10

        risk_score = min(risk_score, 100)

        # ===============================
        # 🔹 Save to Database
        # ===============================

        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute("""
            INSERT INTO transactions (
                amount, type, oldbalanceOrg, newbalanceOrig,
                oldbalanceDest, newbalanceDest,
                hour, device, location, frequency,
                prediction, probability, risk_score, timestamp
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            float(data['amount']),
            data['type'],
            float(data['oldbalanceOrg']),
            float(data['newbalanceOrig']),
            float(data['oldbalanceDest']),
            float(data['newbalanceDest']),
            hour,
            device,
            location,
            frequency,
            prediction_text,
            round(probability * 100, 2),
            risk_score,
            datetime.now().isoformat()
        ))

        conn.commit()
        conn.close()

        # ===============================
        # 🔹 Structured Response
        # ===============================

        return jsonify({
            "status": "success",
            "timestamp": datetime.now().isoformat(),
            "data": {
                "prediction": prediction_text,
                "ml_probability": round(probability * 100, 2),
                "risk_score": risk_score
            }
        })

    except Exception as e:
        logging.error(f"Prediction error: {e}")
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 400

# ============================================
# 🔹 History API
# ============================================

@app.route('/history', methods=['GET'])
def get_history():
    conn = get_db_connection()
    rows = conn.execute("SELECT * FROM transactions ORDER BY id DESC").fetchall()
    conn.close()

    return jsonify({
        "status": "success",
        "data": [dict(row) for row in rows]
    })

# ============================================
# 🔹 Dashboard Summary API
# ============================================

@app.route('/dashboard', methods=['GET'])
def dashboard():
    conn = get_db_connection()

    total_transactions = conn.execute("SELECT COUNT(*) FROM transactions").fetchone()[0]
    total_fraud = conn.execute(
        "SELECT COUNT(*) FROM transactions WHERE prediction='Fraud ❌'"
    ).fetchone()[0]
    avg_risk = conn.execute("SELECT AVG(risk_score) FROM transactions").fetchone()[0] or 0
    high_risk_alerts = conn.execute(
        "SELECT COUNT(*) FROM transactions WHERE risk_score >= 70"
    ).fetchone()[0]

    conn.close()

    fraud_percentage = (
        round((total_fraud / total_transactions) * 100, 2)
        if total_transactions > 0 else 0
    )

    return jsonify({
        "status": "success",
        "data": {
            "total_transactions": total_transactions,
            "total_fraud": total_fraud,
            "fraud_percentage": fraud_percentage,
            "average_risk_score": round(avg_risk, 2),
            "high_risk_alerts": high_risk_alerts
        }
    })

# ============================================
# 🔹 Run Server
# ============================================

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
