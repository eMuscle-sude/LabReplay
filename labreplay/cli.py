import argparse
import sys
import zipfile
from pathlib import Path

from .engine import analyze_batch
from .models import PROJECT
from .reporter import build_rule_only_report
from .store import WorkspaceStore, dump, save, workspace
from .web_server import create_server


def demo_init(store, source, force):
    for name in ("batch_01_intervention", "batch_02_control", "batch_03_blind"):
        path = source/name
        batch_id = name
        if force or not store.batch(name).exists():
            files = {f:(path/f).read_bytes() for f in ("plan.md","log_raw.md","curve.csv")}
            batch_id = store.import_batch_files(files, name)["batch_id"]
        data = analyze_batch(store,batch_id)
        print(batch_id, data["snapshot_id"], len(data["segments"]), "段")


def main():
    parser = argparse.ArgumentParser(prog="labreplay")
    commands = parser.add_subparsers(dest="cmd", required=True)
    demo = commands.add_parser("demo-init")
    demo.add_argument("--force",action="store_true",help="重新导入为独立副本，保留审计历史")
    demo.add_argument("--source-dir",type=Path,default=PROJECT/"科研实验记录与批次复盘_演示数据/inputs")
    web = commands.add_parser("serve")
    web.add_argument("--host",default="127.0.0.1")
    web.add_argument("--port",type=int,default=8765)
    camera = web.add_mutually_exclusive_group()
    camera.add_argument("--pineacam",action="store_true",help="启用本机松果单次拍照与同图识别")
    camera.add_argument("--pineacam-wifi",metavar="IP",help="从松果局域网 RTSP 预览并抓拍，无需 SSH 登录")
    web.add_argument("--overview",action="store_true",help="打开新版实验总览，使用独立的光学演示批次")
    analyze = commands.add_parser("analyze")
    analyze.add_argument("batch_id")
    analyze.add_argument("--export",action="store_true")
    commands.add_parser("generate-mcp-config").add_argument("--out",type=Path,default=workspace()/"labreplay-mcp.json")
    commands.add_parser("package-skill").add_argument("--out",type=Path,default=workspace()/"lab-replay-skill.zip")
    args = parser.parse_args()
    store = WorkspaceStore()
    if args.cmd=="demo-init":
        demo_init(store,args.source_dir,args.force)
    elif args.cmd=="serve":
        if args.pineacam_wifi and not args.overview:
            parser.error("--pineacam-wifi 只适用于 --overview")
        with create_server(store,args.host,args.port,pineacam=args.pineacam,overview=args.overview,
                           wifi=args.pineacam_wifi) as server:
            print(f"LabReplay · http://{args.host}:{server.server_port}/",flush=True)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass
    elif args.cmd=="analyze":
        data = analyze_batch(store,args.batch_id)
        if args.export:
            report = build_rule_only_report(store,args.batch_id,data["analysis_run_id"])
            print(dump(report))
            if not report["verified"]:
                raise SystemExit(1)
        else:
            print(dump(data))
    else:
        args.out.parent.mkdir(parents=True,exist_ok=True)
        if args.cmd=="generate-mcp-config":
            config = dict(command=sys.executable,args=["-B","-X","utf8","-m","labreplay.mcp_server"],
                          cwd=str(PROJECT),env=dict(PYTHONPATH=str(PROJECT),LABREPLAY_WORKSPACE=str(store.root)))
            save(args.out,dict(mcpServers=dict(labreplay=config)))
        else:
            with zipfile.ZipFile(args.out,"w",compression=zipfile.ZIP_DEFLATED) as archive:
                for path in ("lab-replay/SKILL.md","lab-replay/references/evidence_rules.md"):
                    archive.write(PROJECT/"skills"/path,path)
        print(args.out)
