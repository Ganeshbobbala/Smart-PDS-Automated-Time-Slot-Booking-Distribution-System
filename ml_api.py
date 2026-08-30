from flask import Flask, request, jsonify
import joblib
import pandas as pd

app = Flask(__name__)

# Load model and encoders
model = joblib.load("ration_model.pkl")
le_district = joblib.load("le_district.pkl")
le_gas = joblib.load("le_gas.pkl")
le_status = joblib.load("le_status.pkl")
le_card = joblib.load("le_card.pkl")

@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.json
        
        # Extract features with defaults
        district = data.get("district", "Hyderabad")
        family_members = data.get("family_members", 3)
        monthly_income = data.get("monthly_income", 5000)
        rice_quota_kg = data.get("rice_quota_kg", 25)
        wheat_quota_kg = data.get("wheat_quota_kg", 10)
        sugar_quota_kg = data.get("sugar_quota_kg", 2)
        gas_connection = data.get("gas_connection", "Yes")
        status = data.get("status", "Active")

        # Transform features safely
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

        input_data = pd.DataFrame([{
            "district": safe_transform(le_district, district, "Chennai"),
            "family_members": family_members,
            "monthly_income": monthly_income,
            "rice_quota_kg": rice_quota_kg,
            "wheat_quota_kg": wheat_quota_kg,
            "sugar_quota_kg": sugar_quota_kg,
            "gas_connection": safe_transform(le_gas, gas_connection, "Yes"),
            "status": safe_transform(le_status, status, "Active")
        }])

        prediction = model.predict(input_data)
        result = le_card.inverse_transform(prediction)[0]

        return jsonify({"predicted_card_type": result})
    except Exception as e:
        print(f"Prediction Error: {e}")
        return jsonify({"predicted_card_type": "BPL (White)", "error": str(e)})

if __name__ == "__main__":
    app.run(port=5001, debug=True)