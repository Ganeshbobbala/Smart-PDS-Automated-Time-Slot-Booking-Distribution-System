import logging
import math
import os
from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import numpy as np

logging.basicConfig(level=os.environ.get("LOG_LEVEL", "INFO"))
logger = logging.getLogger("smart_pds_ml")

app = Flask(__name__)

allowed_origins_raw = os.environ.get("ALLOWED_ORIGINS", "").strip()
if allowed_origins_raw:
    CORS(app, origins=[o.strip() for o in allowed_origins_raw.split(",") if o.strip()])
else:
    CORS(app, origins=[r"http://localhost(:\d+)?", r"http://127\.0\.0\.1(:\d+)?"])

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Load model and encoders trained on the 1500-family PDS dataset
model = joblib.load(os.path.join(BASE_DIR, "ration_model.pkl"))
le_district = joblib.load(os.path.join(BASE_DIR, "le_district.pkl"))
le_gas = joblib.load(os.path.join(BASE_DIR, "le_gas.pkl"))
le_status = joblib.load(os.path.join(BASE_DIR, "le_status.pkl"))
le_card = joblib.load(os.path.join(BASE_DIR, "le_card.pkl"))

# Common town/city aliases -> trained district names
DISTRICT_ALIASES = {
    "vijayawada": "NTR",
    "ongole": "Prakasam",
    "addanki": "Prakasam",
    "komminenivaripalem": "Prakasam",
    "secunderabad": "Hyderabad",
    "hanamkonda": "Warangal",
    "kadapa": "Kadapa",
    "y.s.r. kadapa": "Kadapa",
    "ananthapuramu": "Anantapur",
    "sri potti sriramulu nellore": "Nellore",
    "tiruchirapalli": "Tiruchirappalli",
    "kanchipuram": "Kancheepuram",
    "spot registered": "Hyderabad",
}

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


def normalize_district(raw_district):
    cleaned = str(raw_district or "").strip()
    if not cleaned:
        return "Hyderabad"
    return DISTRICT_ALIASES.get(cleaned.lower(), cleaned)


def parse_finite_float(val, default_val):
    if val is None or isinstance(val, bool):
        if isinstance(val, bool):
            raise ValueError("Boolean is not valid")
        return float(default_val)
    parsed = float(val)
    if not math.isfinite(parsed):
        raise ValueError("Non-finite float")
    return parsed


@app.route("/", methods=["GET"])
def root():
    return jsonify({
        "message": "Smart PDS Machine Learning Microservice Active",
        "endpoints": ["/health", "/predict"]
    })


@app.route("/health", methods=["GET"])
def health():
    artifacts_ready = all(obj is not None for obj in (model, le_district, le_gas, le_status, le_card))
    if not artifacts_ready:
        return jsonify({"status": "unhealthy", "error": "Model artifacts not loaded"}), 503
    return jsonify({
        "status": "online",
        "model": "RandomForestClassifier (150 estimators)",
        "dataset_records": 1500,
        "districts_supported": len(le_district.classes_),
        "classes": le_card.classes_.tolist()
    })


@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON body"}), 400

    try:
        raw_district = normalize_district(data.get("district", "Hyderabad"))
        raw_members = data.get("family_members", 4)
        if isinstance(raw_members, bool):
            raise ValueError("Boolean is not valid for family_members")
        family_members = int(raw_members)
        monthly_income = parse_finite_float(data.get("monthly_income"), 5000)
        rice_quota_kg = parse_finite_float(data.get("rice_quota_kg"), family_members * 5)
        wheat_quota_kg = parse_finite_float(data.get("wheat_quota_kg"), 2)
        sugar_quota_kg = parse_finite_float(data.get("sugar_quota_kg"), 1)
        gas_connection = str(data.get("gas_connection", "Yes")).strip()
        status = str(data.get("status", "Active")).strip()
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid numeric input parameters"}), 400

    if (
        family_members < 1
        or family_members > 25
        or monthly_income < 0
        or rice_quota_kg < 0
        or wheat_quota_kg < 0
        or sugar_quota_kg < 0
    ):
        return jsonify({"error": "family_members must be 1..25 and numeric values must be >= 0"}), 400

    try:
        transformed_dist = safe_transform(le_district, raw_district, "Hyderabad")
        matched_district_name = le_district.inverse_transform([transformed_dist])[0]

        state_code = DISTRICT_TO_STATE.get(matched_district_name.lower())
        state_info = STATE_DISTRICTS.get(state_code, {})
        state_name = state_info.get('state_name', 'National PDS')
        allowed_cards = state_info.get('allowed_cards', set(le_card.classes_))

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

        probabilities = model.predict_proba(input_data)[0]

        masked_probs = [
            probabilities[i] if c in allowed_cards else -1.0
            for i, c in enumerate(le_card.classes_)
        ]
        best_index = int(np.argmax(masked_probs))
        predicted_card = str(le_card.classes_[best_index])
        confidence = float(round(probabilities[best_index], 4))

        if predicted_card == 'AAY':
            entitled_rice = 35.0
            entitled_wheat = 5.0
            entitled_sugar = 1.0
        else:
            entitled_rice = float(family_members * 5)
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
        logger.exception("Prediction Error: %s", e)
        return jsonify({
            "status": "error",
            "error": "Model prediction failed"
        }), 500


@app.errorhandler(404)
def not_found(_err):
    return jsonify({"error": "Endpoint not found"}), 404


@app.errorhandler(405)
def method_not_allowed(_err):
    return jsonify({"error": "Method not allowed"}), 405


@app.errorhandler(500)
def internal_error(_err):
    return jsonify({"error": "Internal server error"}), 500


if __name__ == "__main__":
    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", 5001))
    debug = os.environ.get("FLASK_DEBUG", "false").lower() == "true"

    if not debug:
        try:
            from waitress import serve
            serve(app, host=host, port=port)
        except ImportError:
            app.run(host=host, port=port, debug=False)
    else:
        app.run(host=host, port=port, debug=True)
