import json
from pathlib import Path
from typing import Optional

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# -----------------------------------------------------------------
# Load model (produced by the training notebook) + allowed locations
# -----------------------------------------------------------------
MODEL_PATH = Path(__file__).parent / "house_price.pkl"
LOCATIONS_PATH = Path(__file__).parent / "locations.json"

if not MODEL_PATH.exists():
    raise FileNotFoundError(
        f"Model file not found at {MODEL_PATH}. "
        "Train the model in the notebook and copy house_price.pkl "
        "(and locations.json) into the backend/ folder."
    )

model = joblib.load(MODEL_PATH)

ALLOWED_LOCATIONS = []
if LOCATIONS_PATH.exists():
    with open(LOCATIONS_PATH, "r") as f:
        ALLOWED_LOCATIONS = json.load(f)

app = FastAPI(title="House Price Prediction API")

# Allow the React frontend (running on a different port) to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -----------------------------------------------------------------
# Request schema
# -----------------------------------------------------------------
# Matches the columns produced by the cleaning notebook:
# carpet_area_sqft, floor_num, bathroom, balcony (numeric)
# location_grouped, Furnishing, Transaction, Ownership, facing (categorical)
class PredictionRequest(BaseModel):
    location: str                 # will be mapped to "other" if not in ALLOWED_LOCATIONS
    carpet_area_sqft: float
    floor_num: int
    bathroom: int
    balcony: int
    furnishing: str                # "Furnished" | "Semi-Furnished" | "Unfurnished"
    transaction: str               # "New Property" | "Resale"
    ownership: Optional[str] = "Freehold"
    facing: Optional[str] = "East"


class PredictionResponse(BaseModel):
    predicted_price: float


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/locations")
def get_locations():
    return {"locations": ALLOWED_LOCATIONS}


@app.post("/predict", response_model=PredictionResponse)
def predict(payload: PredictionRequest):
    try:
        location_grouped = payload.location if payload.location in ALLOWED_LOCATIONS else "other"

        # Build a single-row DataFrame with exactly the column names used in training.
        # Because we exported a full Pipeline, no manual encoding is needed here.
        input_df = pd.DataFrame([{
            "carpet_area_sqft": payload.carpet_area_sqft,
            "floor_num": payload.floor_num,
            "bathroom": payload.bathroom,
            "balcony": payload.balcony,
            "location_grouped": location_grouped,
            "Furnishing": payload.furnishing,
            "Transaction": payload.transaction,
            "Ownership": payload.ownership,
            "facing": payload.facing,
        }])

        prediction = model.predict(input_df)[0]
        return PredictionResponse(predicted_price=round(float(prediction), 2))

    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Prediction failed: {str(e)}")
