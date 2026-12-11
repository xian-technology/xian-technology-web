import asyncio
import json
import sys
from contextlib import asynccontextmanager
from types import SimpleNamespace

import pytest

from xian_tech.pages.samples import SCENARIO_TRANSFER_WS_TRACKING


@pytest.fixture
def sample(monkeypatch, request):
    messages = asyncio.Queue()
    acknowledged = False
    funded_wallet = object()

    async def receive():
        nonlocal acknowledged
        message = await messages.get()
        if message == {"jsonrpc": "2.0", "id": 1, "result": {}}:
            acknowledged = True
        return json.dumps(message)

    async def subscribe(frame):
        assert json.loads(frame)["method"] == "subscribe"
        messages.put_nowait(
            {"jsonrpc": "2.0", "id": 1, "result": {"events": {"tx.hash": ["OTHER"]}}}
        )
        messages.put_nowait({"jsonrpc": "2.0", "id": 1, "result": {}})

    async def send(**kwargs):
        assert acknowledged, (
            "The node must acknowledge the subscription before the transfer is sent."
        )
        messages.put_nowait(
            {
                "result": {
                    "events": {"tx.hash": ["ABC123"]},
                    "data": {"value": {"TxResult": {"result": request.param}}},
                }
            }
        )
        return SimpleNamespace(admission="accepted", submitted=True, tx_hash="abc123")

    @asynccontextmanager
    async def connect(*args, **kwargs):
        yield SimpleNamespace(send=subscribe, recv=receive)

    @asynccontextmanager
    async def client(*args, **kwargs):
        assert kwargs["wallet"] is funded_wallet
        yield SimpleNamespace(send=send)

    monkeypatch.setitem(sys.modules, "websockets", SimpleNamespace(connect=connect))
    monkeypatch.setitem(
        sys.modules,
        "xian_py",
        SimpleNamespace(
            Wallet=object,
            XianAsync=client,
            XianClientConfig=SimpleNamespace,
        ),
    )
    monkeypatch.setitem(
        sys.modules, "xian_py.transaction", SimpleNamespace(decode_str=lambda text: text)
    )
    namespace = {"__name__": "transfer_sample"}
    exec(SCENARIO_TRANSFER_WS_TRACKING, namespace)
    return namespace["send_and_confirm_ws"], funded_wallet


@pytest.mark.parametrize(
    ("sample", "expected"),
    [
        ({"data": '{"status":0,"result":"ok"}'}, (True, "ok")),
        ({"log": "committed"}, (True, "committed")),
        ({"code": 1, "log": "insufficient balance"}, (False, "insufficient balance")),
    ],
    indirect=["sample"],
)
def test_websocket_transfer_tracks_a_commit_during_submission(sample, expected):
    send_and_confirm, wallet = sample
    assert asyncio.run(send_and_confirm(wallet, "recipient", 5)) == expected
