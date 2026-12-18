import asyncio
import os
import sys
import tempfile
import unittest

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
from labreplay.models import PROJECT
from tests.test_parsers import INPUTS


class McpTest(unittest.TestCase):
    def test_session(self):
        with tempfile.TemporaryDirectory() as tmp:
            asyncio.run(self.session(tmp))

    async def session(self, tmp):
        params = StdioServerParameters(command=sys.executable,args=["-B","-X","utf8","-m","labreplay.mcp_server"],
                    cwd=str(PROJECT),env=dict(os.environ,LABREPLAY_WORKSPACE=tmp))
        async with stdio_client(params) as streams, ClientSession(*streams) as client:
            await client.initialize()
            tools = (await client.list_tools()).tools
            self.assertEqual({t.name for t in tools},{"import_batch","log_event","confirm_event",
                            "get_batch_state","analyze_batch","compare_batches","export_report"})
            self.assertEqual(sum(t.annotations.readOnlyHint for t in tools),3)
            self.assertEqual((await client.list_resources()).resources,[])
            self.assertEqual((await client.list_resource_templates()).resourceTemplates,[])
            self.assertTrue((await client.call_tool("import_batch",{"extra":1})).isError)

            async def call(name,**args):
                response = await client.call_tool(name,args)
                self.assertFalse(response.isError,response.content)
                return response.structuredContent

            a = (await call("import_batch",source_dir=str(INPUTS[0])))["batch_id"]
            c = (await call("import_batch",source_dir=str(INPUTS[2])))["batch_id"]
            e = await call("log_event",batch_id=a,kind="operation",text="录入",params={"detector_gear":"G"},
                           ocr_candidates={"detector_gear":"H"})
            self.assertEqual(e["status"],"pending_confirmation")
            await call("confirm_event",batch_id=a,event_id=e["event_id"],decision="confirm")
            self.assertEqual(len((await call("get_batch_state",batch_id=a))["confirmed_events"]),1)
            d = await call("analyze_batch",batch_id=a)
            for ref, valid in [("EVID:curve:L999",False),("EVID:curve:L7-L11",True)]:
                out = await call("export_report",batch_id=a,analysis_run_id=d["analysis_run_id"],
                        title="复盘",executive_summary="峰顶截断",confounders_and_gaps=[],next_experiments=[],
                        findings=[dict(claim="R2 >5862.129",citations=[ref],confidence_note="仅下限")])
                self.assertEqual(out["verified"],valid)
            cmp = await call("compare_batches",batch_id_a=a,batch_id_b=c)
            self.assertIsNone(cmp["absolute_comparison"])
