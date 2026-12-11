from xian_tech.pages.api import RPC_SECTIONS
from xian_tech.pages.node_network import SETUP_FLOW_COMMANDS


def test_current_rpc_reference_lists_native_node_methods():
    methods = {item["operation_id"] for group in RPC_SECTIONS for item in group["items"]}
    assert {"ready", "status", "tx", "committed_blocks", "abci_query"} <= methods
    assert not methods & {"tx_search", "block_search", "genesis_chunked", "dial_peers"}


def test_node_setup_uses_the_native_localnet_lifecycle():
    for action in ("init", "start", "status"):
        assert f"xian network localnet {action} --home ./malachite-dev" in SETUP_FLOW_COMMANDS
