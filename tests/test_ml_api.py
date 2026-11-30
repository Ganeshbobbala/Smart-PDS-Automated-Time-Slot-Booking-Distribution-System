import unittest

from ml_api import app


class MlApiTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_root_and_health(self):
        root_res = self.client.get("/")
        self.assertEqual(root_res.status_code, 200)
        self.assertIn("endpoints", root_res.get_json())

        health_res = self.client.get("/health")
        self.assertEqual(health_res.status_code, 200)
        payload = health_res.get_json()
        self.assertEqual(payload["status"], "online")
        self.assertGreater(payload["districts_supported"], 0)

    def test_predict_with_district_and_alias(self):
        res_ap = self.client.post(
            "/predict",
            json={
                "district": "Vijayawada",
                "family_members": 4,
                "monthly_income": 4500,
                "gas_connection": "Yes",
                "status": "Active",
            },
        )
        self.assertEqual(res_ap.status_code, 200)
        data_ap = res_ap.get_json()
        self.assertEqual(data_ap["status"], "success")
        self.assertEqual(data_ap["state_code"], "AP")
        self.assertEqual(data_ap["district"], "NTR")
        self.assertIn(data_ap["predicted_card_type"], ["AAY", "Rice Card"])

        res_tg = self.client.post(
            "/predict",
            json={
                "district": "Hyderabad",
                "family_members": 3,
                "monthly_income": 12000,
            },
        )
        self.assertEqual(res_tg.status_code, 200)
        self.assertEqual(res_tg.get_json()["state_code"], "TG")

    def test_rejects_invalid_and_non_finite_inputs(self):
        self.assertEqual(self.client.post("/predict", data="not-json", content_type="application/json").status_code, 400)
        self.assertEqual(self.client.post("/predict", json={"family_members": 0}).status_code, 400)
        self.assertEqual(self.client.post("/predict", json={"family_members": True}).status_code, 400)
        self.assertEqual(self.client.post("/predict", json={"monthly_income": -10}).status_code, 400)
        self.assertEqual(self.client.post("/predict", json={"monthly_income": "nan"}).status_code, 400)
        self.assertEqual(self.client.post("/predict", json={"monthly_income": "inf"}).status_code, 400)

    def test_json_404_handler(self):
        res = self.client.get("/does-not-exist")
        self.assertEqual(res.status_code, 404)
        self.assertEqual(res.get_json()["error"], "Endpoint not found")


if __name__ == "__main__":
    unittest.main()
