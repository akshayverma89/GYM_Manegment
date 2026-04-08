import unittest

from fastapi import HTTPException

from app.api.routes.attendance import _validate_gym_proximity


class SmartGpsValidationTests(unittest.TestCase):
    def test_distance_20_accuracy_10_allows(self):
        distance, accuracy = _validate_gym_proximity(22.7600674, 75.8643495, 10)
        self.assertLessEqual(distance, 20)
        self.assertEqual(round(accuracy), 10)

    def test_distance_110_accuracy_15_allows(self):
        distance, accuracy = _validate_gym_proximity(22.7608769, 75.8643495, 15)
        self.assertLessEqual(distance, 120)
        self.assertEqual(round(accuracy), 15)

    def test_distance_150_blocks(self):
        with self.assertRaises(HTTPException) as context:
            _validate_gym_proximity(22.7612366, 75.8643495, 15)

        self.assertEqual(context.exception.status_code, 403)
        self.assertEqual(context.exception.detail, "You are outside gym range")

    def test_accuracy_130_blocks(self):
        with self.assertRaises(HTTPException) as context:
            _validate_gym_proximity(22.7598877, 75.8643495, 130)

        self.assertEqual(context.exception.status_code, 403)
        self.assertEqual(context.exception.detail, "GPS signal too weak. Move to open area.")


if __name__ == "__main__":
    unittest.main()
