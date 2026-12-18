import os
import sys
import zipfile
from unittest.mock import patch

from labreplay.cli import main
from labreplay.store import load
from tests.test_store import WorkspaceTest


class CliTest(WorkspaceTest):
    def test_commands(self):
        with patch.dict(os.environ,LABREPLAY_WORKSPACE=str(self.root)),patch("builtins.print"):
            for args in (["demo-init"],["demo-init"],["generate-mcp-config"],["package-skill"],
                         ["analyze","batch_02_control","--export"]):
                with patch.object(sys,"argv",["labreplay",*args]):
                    main()
        self.assertEqual(len(list(self.store.batches.iterdir())),3)
        cfg = load(self.root/"labreplay-mcp.json")["mcpServers"]["labreplay"]
        self.assertEqual(cfg["command"],sys.executable)
        self.assertEqual(set(cfg["env"]),{"PYTHONPATH","LABREPLAY_WORKSPACE"})
        with zipfile.ZipFile(self.root/"lab-replay-skill.zip") as z:
            self.assertIsNone(z.testzip())
            self.assertEqual(z.namelist(),["lab-replay/SKILL.md","lab-replay/references/evidence_rules.md"])
