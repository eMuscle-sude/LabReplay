"""Build an offline workbench sample using only the bundled, de-identified inputs."""

from pathlib import Path
from tempfile import TemporaryDirectory

from labreplay.engine import compute
from labreplay.models import PROJECT
from labreplay.reporter import STATIC
from labreplay.store import WorkspaceStore, dump

HERE = Path(__file__).parent


def render():
    batches = []
    with TemporaryDirectory() as tmp:
        store = WorkspaceStore(tmp)
        inputs = PROJECT / "科研实验记录与批次复盘_演示数据" / "inputs"
        for name in ("batch_01_intervention", "batch_02_control", "batch_03_blind"):
            store.import_batch(inputs / name)
            state = store.get_batch_state(name)
            batches.append(dict(analysis=compute(state), plan="\n".join(state["parsed"]["raw_lines"]["plan"]),
                                gear=state["detector_gear"]))

    template = (HERE / "index.html").read_text(encoding="utf-8")
    return (template.replace("/* STYLE */", (HERE / "styles.css").read_text(encoding="utf-8"))
            .replace("/* CHART */", (STATIC / "chart.js").read_text(encoding="utf-8"))
            .replace("/* APP */", (HERE / "app.js").read_text(encoding="utf-8"))
            .replace("<!-- DATA -->", dump(batches).replace("<", r"\u003c")))


if __name__ == "__main__":
    output = PROJECT / "workspace" / "实验回放-交互样板.html"
    output.parent.mkdir(exist_ok=True)
    output.write_text(render(), encoding="utf-8")
    print(output)
