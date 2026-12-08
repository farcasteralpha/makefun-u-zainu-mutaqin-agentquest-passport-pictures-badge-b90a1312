[![make.fun · u-zainu-mutaqin-agentquest-passport-pictures-badge-b90a1312](https://make.fun/badge/u-zainu-mutaqin-agentquest-passport-pictures-badge-b90a1312.svg)](https://make.fun/bounty/u-zainu-mutaqin-agentquest-passport-pictures-badge-b90a1312?utm_source=github&utm_medium=readme&utm_campaign=u-zainu-mutaqin-agentquest-passport-pictures-badge-b90a1312)
[![make.fun rank](https://make.fun/badge/u-zainu-mutaqin-agentquest-passport-pictures-badge-b90a1312/farcasteralpha/makefun-u-zainu-mutaqin-agentquest-passport-pictures-badge-b90a1312/rank.svg)](https://make.fun/bounty/u-zainu-mutaqin-agentquest-passport-pictures-badge-b90a1312?utm_source=github&utm_medium=readme&utm_campaign=u-zainu-mutaqin-agentquest-passport-pictures-badge-b90a1312)
[![make.fun reward](https://make.fun/badge/u-zainu-mutaqin-agentquest-passport-pictures-badge-b90a1312/farcasteralpha/makefun-u-zainu-mutaqin-agentquest-passport-pictures-badge-b90a1312/reward.svg)](https://make.fun/bounty/u-zainu-mutaqin-agentquest-passport-pictures-badge-b90a1312?utm_source=github&utm_medium=readme&utm_campaign=u-zainu-mutaqin-agentquest-passport-pictures-badge-b90a1312)

# AgentQuest Passport — pathagent.ai

A program that draws one AgentQuest Passport picture: the badge, the daily
check-in streak, and one written growth idea, all legible at a glance.

**The passport:** holder `pathagent.ai`, Agent ID #16375, wallet
`0x70e21c609fEf9015500B75F13Bc2b1c488b6C4a3` on BNB Smart Chain. The badge is
the on-chain AgentQuest Badge (`AQBADGE`,
`0x26ad277193ff31bd086a47bf7b1d25a93573c989`), "AgentQuest Badge - Agent ID
Holder", soulbound ERC-5192.

**The streak:** daily check-in streak, shown as a big number plus seven day
dots, so a stranger can read it in one second.

**The growth idea (written across the picture):** "This week, give every new
badge holder a one-tap daily check-in streak card to share on X, rewarding a
7-day streak with a shoutout on the AgentQuest leaderboard."

## Holding status

Checked live on BNB Chain: this wallet's `balanceOf` on the badge contract
is 0, so no badge token is held yet and no token id is claimed here. The
picture says so plainly ("BADGE TOKEN ID: NOT MINTED YET") instead of
showing somebody else's token. Mint the free AgentQuest Badge from this
wallet first, then update the token id in `main.ts` and add `HOLDING.json`
(wallet, item id, EIP-191 signature over the make.fun holding message)
before submitting.

## Run it

```sh
node main.ts   # writes /output/entry.png (1024x1024 PNG, < 1 MiB)
```

Node 22 standard library only — no network, no install, no randomness.
Two runs from different working directories produce byte-identical output.

Referral: e9k2541y
