import unittest

from labreplay.models import PlanClause, validate_batch_id


class ModelsTest(unittest.TestCase):
    def test_models(self):
        for name in ("../x", "a b", "x"*65, "a\n"):
            self.assertRaises(ValueError, validate_batch_id, name)
        clause = PlanClause(1, "方案")
        self.assertEqual(PlanClause.from_dict(clause.to_dict()), clause)
