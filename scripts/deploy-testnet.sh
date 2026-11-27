#!/bin/sh
# Deploy the Tavern Quest realm to the Gno.land Onyx testnet.
#
# Usage: ./scripts/deploy-testnet.sh <key-name>
#
# The key must already exist in gnokey and be funded from the public
# testnet faucet (https://faucet.gno.land, Onyx testnet). Only testnet
# funds are ever used; this script never touches mainnet.
set -eu

KEY="${1:-}"
if [ -z "$KEY" ]; then
	echo "usage: $0 <gnokey key-name>" >&2
	exit 1
fi

export PATH="$HOME/.gno/bin-src:$HOME/.gno/bin:$PATH"  # bin-src first: patched gnokey (proxy-aware) for testnet
export GNOROOT="${GNOROOT:-$HOME/.gno/src}"
REALM_DIR="$(dirname "$0")/../realm/tavernquest"
CHAINID="onyx-1"
REMOTE="https://rpc.onyx.testnets.gno.land:443"

ADDR="$(gnokey list 2>/dev/null | grep -F "$KEY (local)" | sed 's/.*addr: \(g1[0-9a-z]*\).*/\1/' | head -1)"
echo "key: $KEY"
echo "checking balance..."
gnokey query bank/balances/"$ADDR" -remote "$REMOTE" || true

cd "$REALM_DIR"
gno fmt ./...
gno lint ./...
gno test ./...

echo "deploying realm..."
# Gas: the realm uses ~54.4M gas to deploy, and the chain charges
# 1ugnot/1000 gas, so the fee must be >= gas-wanted/1000. 10M gas-wanted
# fails out-of-gas; 20,000ugnot fee fails insufficient-fee at 70M.
gnokey maketx addpkg \
	-pkgpath "gno.land/r/$ADDR/tavernquest" \
	-pkgdir . \
	-gas-fee 100000ugnot -gas-wanted 70000000 \
	-chainid "$CHAINID" -remote "$REMOTE" \
	"$KEY"

echo ""
echo "deployed (if OK! above):"
echo "  https://onyx.testnets.gno.land/r/$ADDR/tavernquest"
echo "NOTE: gnomod.toml in this repo pins the original deployer address."
echo "If you deploy under a different address, update the module path in"
echo "gnomod.toml to gno.land/r/<your-g1-address>/tavernquest first."
