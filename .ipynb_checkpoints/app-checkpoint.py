# app.py
from fastapi import FastAPI
from pydantic import BaseModel
import joblib
import pandas as pd
import numpy as np

# -----------------------------------------------------
# 1. Create FastAPI instance
# -----------------------------------------------------
app = FastAPI(
    title="VIORA Career Counselling API",
    version="1.0",
    description="An intelligent AI-based career recommendation system using the trained XGBoost model."
)

# -----------------------------------------------------
# 2. Load trained model and encoders
# -----------------------------------------------------
model = joblib.load("career_counsellor_xgboost.pkl")
career_label_encoder = joblib.load("career_label_encoder.pkl")
dreamcareer_label_encoder = joblib.load("dreamcareer_label_encoder.pkl")

# -----------------------------------------------------
# 3. Load and rebuild training structure
# -----------------------------------------------------
training_df = pd.read_csv("career_data.csv")
training_df = training_df.drop_duplicates()

# Encode DreamCareer as done during training
training_df["DreamCareer"] = dreamcareer_label_encoder.transform(training_df["DreamCareer"])
training_df["DreamCareer_Weighted"] = training_df["DreamCareer"] * 5

categorical_cols = ["Gender", "Stream", "Preferred_Work_Style"]
training_df = pd.get_dummies(training_df, columns=categorical_cols, drop_first=True)

# Drop target column
training_df = training_df.drop(columns=["Career_Label"], errors="ignore")

# Store training column order
training_columns = training_df.columns.tolist()

# -----------------------------------------------------
# 4. Define request schema using Pydantic
# -----------------------------------------------------
class UserInput(BaseModel):
    Age: int
    Gender: str
    Stream: str
    Preferred_Work_Style: str
    DreamCareer: str
    Math_Score: int
    Science_Score: int
    Language_Score: int
    Skill_Programming: float
    Skill_Design: float
    Skill_Communication: float
    Skill_ProblemSolving: float
    Interest_Technology: float
    Interest_Art: float
    Interest_Business: float
    Interest_Healthcare: float
    Openness: float
    Conscientiousness: float
    Extroversion: float

# -----------------------------------------------------
# 5. Preprocessing function (same as notebook)
# -----------------------------------------------------
def preprocess_user_input(user_input: UserInput):
    user_df = pd.DataFrame([user_input.dict()])

    # Encode DreamCareer
    user_df["DreamCareer"] = dreamcareer_label_encoder.transform(user_df["DreamCareer"])
    user_df["DreamCareer_Weighted"] = user_df["DreamCareer"] * 5

    # One-hot encode categorical features
    user_df = pd.get_dummies(user_df, columns=categorical_cols, drop_first=True)

    # Add missing columns
    for col in training_columns:
        if col not in user_df.columns:
            user_df[col] = 0

    # Keep only training columns (correct order)
    user_df = user_df[training_columns]
    return user_df

# -----------------------------------------------------
# 6. Prediction Logic
# -----------------------------------------------------
@app.post("/predict")
def predict_top5(user_input: UserInput):
    """Predict top 5 recommended careers."""
    X_user = preprocess_user_input(user_input)
    probabilities = model.predict_proba(X_user)[0]
    top5_idx = np.argsort(probabilities)[-5:][::-1]

    careers = career_label_encoder.inverse_transform(top5_idx)
    probs = probabilities[top5_idx]

    result = [
        {"career": c, "probability": round(float(p), 4)}
        for c, p in zip(careers, probs)
    ]

    return {"Top 5 Recommended Careers": result}

# -----------------------------------------------------
# 7. Root endpoint
# -----------------------------------------------------
@app.get("/")
def home():
    return {
        "message": "Welcome to VIORA Career Counselling API",
        "available_endpoint": "/predict (POST)",
        "docs_url": "/docs"
    }