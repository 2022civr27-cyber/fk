# train_model.py
import pandas as pd
from sklearn.linear_model import LogisticRegression
import joblib
import os

# 1. Create a representative dataset for training
# Features: amount, type (encoded), oldbalanceOrg, newbalanceOrig, oldbalanceDest, newbalanceDest
# Target: isFraud (0 = Not Fraud, 1 = Fraud)

# Type Encoding: PAYMENT=1, TRANSFER=2, CASH_OUT=3, CASH_IN=4, DEBIT=5
data = {
    'amount': [500.0, 1000000.0, 10.0, 450000.0, 200.0, 50.0, 800000.0, 100.0, 200000.0, 150.0],
    'type': [1, 2, 1, 3, 4, 1, 2, 5, 3, 1],
    'oldbalanceOrg': [600.0, 1000000.0, 50.0, 450000.0, 500.0, 100.0, 800000.0, 200.0, 200000.0, 300.0],
    'newbalanceOrig': [100.0, 0.0, 40.0, 0.0, 700.0, 50.0, 0.0, 100.0, 0.0, 150.0],
    'oldbalanceDest': [0.0, 0.0, 100.0, 0.0, 1000.0, 0.0, 500.0, 50.0, 2000.0, 0.0],
    'newbalanceDest': [500.0, 1000000.0, 110.0, 450000.0, 800.0, 50.0, 800500.0, 150.0, 202000.0, 150.0],
    'isFraud': [0, 1, 0, 1, 0, 0, 1, 0, 1, 0]
}

df = pd.DataFrame(data)

# 2. Define Features (X) and Target (y)
X = df.drop('isFraud', axis=1)
y = df['isFraud']

# 3. Train the Logistic Regression Model
print("Training Logistic Regression model...")
model = LogisticRegression(solver='liblinear') # Liblinear is good for small datasets
model.fit(X, y)

# 4. Save the model to a file
model_path = os.path.join(os.path.dirname(__file__), 'model.pkl')
joblib.dump(model, model_path)

print(f"Success! Model saved at: {model_path}")
