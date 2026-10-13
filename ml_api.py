from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import numpy as np

app = Flask(__name__)
CORS(app)

# Load model and encoders trained on the 1500-family PDS dataset
model = joblib.load("ration_model.pkl")
le_district = joblib.load("le_district.pkl")
le_gas = joblib.load("le_gas.pkl")
le_status = joblib.load("le_status.pkl")
le_card = joblib.load("le_card.pkl")

# Complete district-to-state mapping across AP, TG, and TN
STATE_DISTRICTS = {
    'AP': {
        'state_name': 'Andhra Pradesh',
        'districts': {'Anantapur', 'Chittoor', 'Eluru', 'Guntur', 'Kadapa', 'Kakinada', 
                      'Krishna', 'Kurnool', 'Nandyal', 'Nellore', 'NTR', 'Prakasam', 
                      'Srikakulam', 'Tirupati', 'Visakhapatnam', 'Vizianagaram'},
        'allowed_cards': {'AAY', 'Rice Card'},
        'card_full_names': {
            'AAY': 'Antyodaya Anna Yojana (AAY)',
            'Rice Card': 'White Rice Card (BPL)'
        }
    },
    'TG': {
        'state_name': 'Telangana',
        'districts': {'Adilabad', 'Hyderabad', 'Karimnagar', 'Khammam', 'Mahabubnagar', 
                      'Medchal-Malkajgiri', 'Nalgonda', 'Nizamabad', 'Rangareddy', 
                      'Sangareddy', 'Siddipet', 'Warangal'},
        'allowed_cards': {'AAY', 'FSC'},
        'card_full_names': {
            'AAY': 'Antyodaya Anna Yojana (AAY)',
            'FSC': 'Food Security Card (FSC)'
        }
    },
    'TN': {
        'state_name': 'Tamil Nadu',
        'districts': {'Chennai', 'Coimbatore', 'Dindigul', 'Erode', 'Kancheepuram', 
                      'Madurai', 'Salem', 'Thanjavur', 'Thoothukudi', 'Tiruchirappalli', 
                      'Tirunelveli', 'Vellore'},
        'allowed_cards': {'AAY', 'PHH', 'NPHH'},
        'card_full_names': {
            'AAY': 'Antyodaya Anna Yojana (AAY)',
            'PHH': 'Priority Household (PHH)',
            'NPHH': 'Non-Priority Household (NPHH)'
        }
    }
}

# Reverse lookup: District -> State Code
DISTRICT_TO_STATE = {}
for code, info in STATE_DISTRICTS.items():
    for dist in info['districts']:
        DISTRICT_TO_STATE[dist.lower()] = code

def safe_transform(encoder, val, default_val=None):
    if val in encoder.classes_:
        return encoder.transform([val])[0]
    cleaned = str(val).strip()
    for cls in encoder.classes_:
        if str(cls).lower() == cleaned.lower():
            return encoder.transform([cls])[0]
    if default_val is not None and default_val in encoder.classes_:
        return encoder.transform([default_val])[0]
    return encoder.transform([encoder.classes_[0]])[0]

@app.route("/", methods=["GET"])
def root():
    return jsonify({
        "message": "Smart PDS Machine Learning Microservice Active",
        "endpoints": ["/health", "/predict"]
    })

@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "online",
        "model": "RandomForestClassifier (150 estimators)",
        "dataset_records": 1500,
        "districts_supported": len(le_district.classes_),
        "classes": le_card.classes_.tolist()
    })

@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.json or {}
        
        # Extract features with defaults
        raw_district = str(data.get("district", "Hyderabad")).strip()
        family_members = int(data.get("family_members", 4))
        monthly_income = float(data.get("monthly_income", 5000))
        rice_quota_kg = float(data.get("rice_quota_kg", family_members * 5))
        wheat_quota_kg = float(data.get("wheat_quota_kg", 2))
        sugar_quota_kg = float(data.get("sugar_quota_kg", 1))
        gas_connection = str(data.get("gas_connection", "Yes"))
        status = str(data.get("status", "Active"))

        # Find best district match
        transformed_dist = safe_transform(le_district, raw_district, "Hyderabad")
        matched_district_name = le_district.inverse_transform([transformed_dist])[0]

        # Identify State from district
        state_code = DISTRICT_TO_STATE.get(matched_district_name.lower())
        state_info = STATE_DISTRICTS.get(state_code, {})
        state_name = state_info.get('state_name', 'National PDS')
        allowed_cards = state_info.get('allowed_cards', set(le_card.classes_))

        # Build feature dataframe
        input_data = pd.DataFrame([{
            "district": transformed_dist,
            "family_members": family_members,
            "monthly_income": monthly_income,
            "rice_quota_kg": rice_quota_kg,
            "wheat_quota_kg": wheat_quota_kg,
            "sugar_quota_kg": sugar_quota_kg,
            "gas_connection": safe_transform(le_gas, gas_connection, "Yes"),
            "status": safe_transform(le_status, status, "Active")
        }])

        # Predict probabilities
        probabilities = model.predict_proba(input_data)[0]

        # Apply state constraint to ensure state-compatible card issuance
        masked_probs = [
            probabilities[i] if c in allowed_cards else -1.0 
            for i, c in enumerate(le_card.classes_)
        ]
        best_index = int(np.argmax(masked_probs))
        predicted_card = str(le_card.classes_[best_index])
        confidence = float(round(probabilities[best_index], 4))

        # Calculate quota entitlement based on card type & family size
        if predicted_card == 'AAY':
            entitled_rice = 35.0  # Antyodaya Anna Yojana: Fixed 35 kg per family
            entitled_wheat = 5.0
            entitled_sugar = 1.0
        else:
            entitled_rice = float(family_members * 5)  # 5 kg per member under NFSA
            entitled_wheat = 2.0
            entitled_sugar = 1.0

        card_full_name = state_info.get('card_full_names', {}).get(predicted_card, predicted_card)

        return jsonify({
            "status": "success",
            "predicted_card_type": predicted_card,
            "card_name": card_full_name,
            "state": state_name,
            "state_code": state_code,
            "district": matched_district_name,
            "confidence": confidence,
            "quota_entitlement": {
                "rice_kg": entitled_rice,
                "wheat_kg": entitled_wheat,
                "sugar_kg": entitled_sugar
            }
        })
    except Exception as e:
        print(f"Prediction Error: {e}")
        return jsonify({
            "status": "fallback",
            "predicted_card_type": "FSC",
            "card_name": "Food Security Card",
            "error": str(e)
        })

if __name__ == "__main__":
    app.run(port=5001, debug=True)