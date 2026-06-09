// arc2/lib/abi.ts

export const predictionMarketABI = [
  {
    inputs: [{ name: "_treasury", type: "address", internalType: "address" }],
    stateMutability: "nonpayable",
    type: "constructor",
  },
  // ── Write functions ──────────────────────────────────────────────────────────
  {
    inputs: [{ name: "_title", type: "string", internalType: "string" }],
    name: "createMarket",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "_marketId", type: "uint256", internalType: "uint256" },
      { name: "_predictYes", type: "bool", internalType: "bool" },
    ],
    name: "placeBet",
    outputs: [],
    stateMutability: "payable", // msg.value = native token (18 decimals)
    type: "function",
  },
  {
    inputs: [
      { name: "_marketId", type: "uint256", internalType: "uint256" },
      { name: "_result", type: "bool", internalType: "bool" },
    ],
    name: "resolveMarket",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ name: "_marketId", type: "uint256", internalType: "uint256" }],
    name: "claimWinnings",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  // ── View functions ───────────────────────────────────────────────────────────
  {
    inputs: [],
    name: "marketCount",
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    name: "markets",
    outputs: [
      { name: "id",       type: "uint256", internalType: "uint256" },
      { name: "title",    type: "string",  internalType: "string"  },
      { name: "yesPool",  type: "uint256", internalType: "uint256" },
      { name: "noPool",   type: "uint256", internalType: "uint256" },
      { name: "resolved", type: "bool",    internalType: "bool"    },
      { name: "result",   type: "bool",    internalType: "bool"    },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "owner",
    outputs: [{ name: "", type: "address", internalType: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "treasury",
    outputs: [{ name: "", type: "address", internalType: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { name: "", type: "address",  internalType: "address"  },
      { name: "", type: "uint256",  internalType: "uint256"  },
    ],
    name: "userBets",
    outputs: [
      { name: "amount",       type: "uint256", internalType: "uint256" },
      { name: "predictedYes", type: "bool",    internalType: "bool"    },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { name: "", type: "address",  internalType: "address"  },
      { name: "", type: "uint256",  internalType: "uint256"  },
    ],
    name: "hasClaimed",
    outputs: [{ name: "", type: "bool", internalType: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  // ── Events ───────────────────────────────────────────────────────────────────
  {
    anonymous: false,
    inputs: [
      { indexed: true,  name: "id",    type: "uint256", internalType: "uint256" },
      { indexed: false, name: "title", type: "string",  internalType: "string"  },
    ],
    name: "MarketCreated",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true,  name: "marketId",     type: "uint256", internalType: "uint256" },
      { indexed: true,  name: "user",         type: "address", internalType: "address" },
      { indexed: false, name: "amount",       type: "uint256", internalType: "uint256" },
      { indexed: false, name: "predictedYes", type: "bool",    internalType: "bool"    },
    ],
    name: "BetPlaced",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true,  name: "id",     type: "uint256", internalType: "uint256" },
      { indexed: false, name: "result", type: "bool",    internalType: "bool"    },
    ],
    name: "MarketResolved",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true,  name: "marketId", type: "uint256", internalType: "uint256" },
      { indexed: true,  name: "user",     type: "address", internalType: "address" },
      { indexed: false, name: "amount",   type: "uint256", internalType: "uint256" },
    ],
    name: "WinningsClaimed",
    type: "event",
  },
] as const;

export const CONTRACT_ADDRESS = "0xf1916fC2D7EC3E933000d4D622FA74FB9F435a2D";

export const USDC_ADDRESS = "0x3600000000000000000000000000000000000000" as const;


export const fpmmABI = [
  // ── Constructor ──────────────────────────────────────────────────────────────
  {
    inputs: [
      { name: "_conditionalTokens", type: "address", internalType: "address" },
      { name: "_collateralToken", type: "address", internalType: "address" },
      { name: "_conditionId", type: "bytes32", internalType: "bytes32" },
      { name: "_feeNumerator", type: "uint256", internalType: "uint256" },
    ],
    stateMutability: "nonpayable",
    type: "constructor",
  },
  // ── Write functions ──────────────────────────────────────────────────────────
  {
    inputs: [{ name: "amount", type: "uint256", internalType: "uint256" }],
    name: "addLiquidity",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "spender", type: "address", internalType: "address" },
      { name: "value", type: "uint256", internalType: "uint256" },
    ],
    name: "approve",
    outputs: [{ name: "", type: "bool", internalType: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "investmentAmount", type: "uint256", internalType: "uint256" },
      { name: "isYes", type: "bool", internalType: "bool" },
      { name: "minSharesOut", type: "uint256", internalType: "uint256" },
    ],
    name: "buy",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "", type: "address", internalType: "address" },
      { name: "", type: "address", internalType: "address" },
      { name: "", type: "uint256[]", internalType: "uint256[]" },
      { name: "", type: "uint256[]", internalType: "uint256[]" },
      { name: "", type: "bytes", internalType: "bytes" },
    ],
    name: "onERC1155BatchReceived",
    outputs: [{ name: "", type: "bytes4", internalType: "bytes4" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "", type: "address", internalType: "address" },
      { name: "", type: "address", internalType: "address" },
      { name: "", type: "uint256", internalType: "uint256" },
      { name: "", type: "uint256", internalType: "uint256" },
      { name: "", type: "bytes", internalType: "bytes" },
    ],
    name: "onERC1155Received",
    outputs: [{ name: "", type: "bytes4", internalType: "bytes4" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "sharesToSell", type: "uint256", internalType: "uint256" },
      { name: "isYes", type: "bool", internalType: "bool" },
      { name: "minUsdcOut", type: "uint256", internalType: "uint256" },
    ],
    name: "sell",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "to", type: "address", internalType: "address" },
      { name: "value", type: "uint256", internalType: "uint256" },
    ],
    name: "transfer",
    outputs: [{ name: "", type: "bool", internalType: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "from", type: "address", internalType: "address" },
      { name: "to", type: "address", internalType: "address" },
      { name: "value", type: "uint256", internalType: "uint256" },
    ],
    name: "transferFrom",
    outputs: [{ name: "", type: "bool", internalType: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  // ── View functions ──────────────────────────────────────────────────────────
  {
    inputs: [],
    name: "FEE_DENOMINATOR",
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { name: "owner", type: "address", internalType: "address" },
      { name: "spender", type: "address", internalType: "address" },
    ],
    name: "allowance",
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "account", type: "address", internalType: "address" }],
    name: "balanceOf",
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "collateralToken",
    outputs: [{ name: "", type: "address", internalType: "contract IERC20" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "conditionId",
    outputs: [{ name: "", type: "bytes32", internalType: "bytes32" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "conditionalTokens",
    outputs: [{ name: "", type: "address", internalType: "contract ConditionalTokens" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "decimals",
    outputs: [{ name: "", type: "uint8", internalType: "uint8" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "feeNumerator",
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "getReserves",
    outputs: [
      { name: "yesReserve", type: "uint256", internalType: "uint256" },
      { name: "noReserve", type: "uint256", internalType: "uint256" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "name",
    outputs: [{ name: "", type: "string", internalType: "string" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "noTokenId",
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "interfaceId", type: "bytes4", internalType: "bytes4" }],
    name: "supportsInterface",
    outputs: [{ name: "", type: "bool", internalType: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "symbol",
    outputs: [{ name: "", type: "string", internalType: "string" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalSupply",
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "yesTokenId",
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  // ── Events ───────────────────────────────────────────────────────────────────
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "owner", type: "address", internalType: "address" },
      { indexed: true, name: "spender", type: "address", internalType: "address" },
      { indexed: false, name: "value", type: "uint256", internalType: "uint256" },
    ],
    name: "Approval",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "provider", type: "address", internalType: "address" },
      { indexed: false, name: "addedFunds", type: "uint256", internalType: "uint256" },
      { indexed: false, name: "mintedLP", type: "uint256", internalType: "uint256" },
    ],
    name: "LiquidityAdded",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "provider", type: "address", internalType: "address" },
      { indexed: false, name: "burnedLP", type: "uint256", internalType: "uint256" },
      { indexed: false, name: "returnedFunds", type: "uint256", internalType: "uint256" },
    ],
    name: "LiquidityRemoved",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "buyer", type: "address", internalType: "address" },
      { indexed: false, name: "investmentAmount", type: "uint256", internalType: "uint256" },
      { indexed: false, name: "isYes", type: "bool", internalType: "bool" },
      { indexed: false, name: "sharesReceived", type: "uint256", internalType: "uint256" },
    ],
    name: "SharesBought",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "seller", type: "address", internalType: "address" },
      { indexed: false, name: "returnAmount", type: "uint256", internalType: "uint256" },
      { indexed: false, name: "isYes", type: "bool", internalType: "bool" },
      { indexed: false, name: "sharesSold", type: "uint256", internalType: "uint256" },
    ],
    name: "SharesSold",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "from", type: "address", internalType: "address" },
      { indexed: true, name: "to", type: "address", internalType: "address" },
      { indexed: false, name: "value", type: "uint256", internalType: "uint256" },
    ],
    name: "Transfer",
    type: "event",
  },
] as const;

export const usdcABI = [
  {
    inputs: [
      { name: "owner", type: "address", internalType: "address" },
      { name: "spender", type: "address", internalType: "address" },
    ],
    name: "allowance",
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { name: "spender", type: "address", internalType: "address" },
      { name: "amount", type: "uint256", internalType: "uint256" },
    ],
    name: "approve",
    outputs: [{ name: "", type: "bool", internalType: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ name: "account", type: "address", internalType: "address" }],
    name: "balanceOf",
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "decimals",
    outputs: [{ name: "", type: "uint8", internalType: "uint8" }],
    stateMutability: "view",
    type: "function",
  },
] as const;


export const CONDITIONAL_TOKENS_ABI = [
  // ── Constructor ──────────────────────────────────────────────────────────────
  {
    inputs: [],
    stateMutability: "nonpayable",
    type: "constructor",
  },
  // ── Write functions ──────────────────────────────────────────────────────────
  {
    inputs: [
      { name: "oracle", type: "address", internalType: "address" },
      { name: "questionId", type: "bytes32", internalType: "bytes32" },
      { name: "outcomeSlotCount", type: "uint256", internalType: "uint256" },
    ],
    name: "prepareCondition",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "collateralToken", type: "address", internalType: "contract IERC20" },
      { name: "conditionId", type: "bytes32", internalType: "bytes32" },
    ],
    name: "redeemPositions",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "questionId", type: "bytes32", internalType: "bytes32" },
      { name: "payouts", type: "uint256[]", internalType: "uint256[]" },
    ],
    name: "reportPayouts",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "from", type: "address", internalType: "address" },
      { name: "to", type: "address", internalType: "address" },
      { name: "ids", type: "uint256[]", internalType: "uint256[]" },
      { name: "values", type: "uint256[]", internalType: "uint256[]" },
      { name: "data", type: "bytes", internalType: "bytes" },
    ],
    name: "safeBatchTransferFrom",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "from", type: "address", internalType: "address" },
      { name: "to", type: "address", internalType: "address" },
      { name: "id", type: "uint256", internalType: "uint256" },
      { name: "value", type: "uint256", internalType: "uint256" },
      { name: "data", type: "bytes", internalType: "bytes" },
    ],
    name: "safeTransferFrom",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "operator", type: "address", internalType: "address" },
      { name: "approved", type: "bool", internalType: "bool" },
    ],
    name: "setApprovalForAll",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "collateralToken", type: "address", internalType: "contract IERC20" },
      { name: "conditionId", type: "bytes32", internalType: "bytes32" },
      { name: "amount", type: "uint256", internalType: "uint256" },
    ],
    name: "splitPosition",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  // ── View functions ──────────────────────────────────────────────────────────
  {
    inputs: [
      { name: "account", type: "address", internalType: "address" },
      { name: "id", type: "uint256", internalType: "uint256" },
    ],
    name: "balanceOf",
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { name: "accounts", type: "address[]", internalType: "address[]" },
      { name: "ids", type: "uint256[]", internalType: "uint256[]" },
    ],
    name: "balanceOfBatch",
    outputs: [{ name: "", type: "uint256[]", internalType: "uint256[]" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "", type: "bytes32", internalType: "bytes32" }],
    name: "conditions",
    outputs: [
      { name: "oracle", type: "address", internalType: "address" },
      { name: "outcomes", type: "uint256", internalType: "uint256" },
      { name: "resolved", type: "bool", internalType: "bool" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { name: "oracle", type: "address", internalType: "address" },
      { name: "questionId", type: "bytes32", internalType: "bytes32" },
      { name: "outcomeSlotCount", type: "uint256", internalType: "uint256" },
    ],
    name: "getConditionId",
    outputs: [{ name: "", type: "bytes32", internalType: "bytes32" }],
    stateMutability: "pure",
    type: "function",
  },
  {
    inputs: [
      { name: "collateralToken", type: "address", internalType: "contract IERC20" },
      { name: "conditionId", type: "bytes32", internalType: "bytes32" },
      { name: "index", type: "uint256", internalType: "uint256" },
    ],
    name: "getPositionId",
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "pure",
    type: "function",
  },
  {
    inputs: [
      { name: "account", type: "address", internalType: "address" },
      { name: "operator", type: "address", internalType: "address" },
    ],
    name: "isApprovedForAll",
    outputs: [{ name: "", type: "bool", internalType: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "interfaceId", type: "bytes4", internalType: "bytes4" }],
    name: "supportsInterface",
    outputs: [{ name: "", type: "bool", internalType: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    name: "uri",
    outputs: [{ name: "", type: "string", internalType: "string" }],
    stateMutability: "view",
    type: "function",
  },
  // ── Events ───────────────────────────────────────────────────────────────────
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "account", type: "address", internalType: "address" },
      { indexed: true, name: "operator", type: "address", internalType: "address" },
      { indexed: false, name: "approved", type: "bool", internalType: "bool" },
    ],
    name: "ApprovalForAll",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "conditionId", type: "bytes32", internalType: "bytes32" },
      { indexed: true, name: "oracle", type: "address", internalType: "address" },
      { indexed: true, name: "questionId", type: "bytes32", internalType: "bytes32" },
      { indexed: false, name: "outcomeSlotCount", type: "uint256", internalType: "uint256" },
    ],
    name: "ConditionPreparation",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "conditionId", type: "bytes32", internalType: "bytes32" },
      { indexed: true, name: "oracle", type: "address", internalType: "address" },
      { indexed: true, name: "questionId", type: "bytes32", internalType: "bytes32" },
      { indexed: false, name: "outcomeSlotCount", type: "uint256", internalType: "uint256" },
      { indexed: false, name: "payoutNumerators", type: "uint256[]", internalType: "uint256[]" },
    ],
    name: "ConditionResolution",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "stakeholder", type: "address", internalType: "address" },
      { indexed: false, name: "collateralToken", type: "address", internalType: "contract IERC20" },
      { indexed: true, name: "conditionId", type: "bytes32", internalType: "bytes32" },
      { indexed: false, name: "amount", type: "uint256", internalType: "uint256" },
    ],
    name: "PositionSplit",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "stakeholder", type: "address", internalType: "address" },
      { indexed: false, name: "collateralToken", type: "address", internalType: "contract IERC20" },
      { indexed: true, name: "conditionId", type: "bytes32", internalType: "bytes32" },
      { indexed: false, name: "payout", type: "uint256", internalType: "uint256" },
    ],
    name: "PositionsRedeemed",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "operator", type: "address", internalType: "address" },
      { indexed: true, name: "from", type: "address", internalType: "address" },
      { indexed: true, name: "to", type: "address", internalType: "address" },
      { indexed: false, name: "ids", type: "uint256[]", internalType: "uint256[]" },
      { indexed: false, name: "values", type: "uint256[]", internalType: "uint256[]" },
    ],
    name: "TransferBatch",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "operator", type: "address", internalType: "address" },
      { indexed: true, name: "from", type: "address", internalType: "address" },
      { indexed: true, name: "to", type: "address", internalType: "address" },
      { indexed: false, name: "id", type: "uint256", internalType: "uint256" },
      { indexed: false, name: "value", type: "uint256", internalType: "uint256" },
    ],
    name: "TransferSingle",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: false, name: "value", type: "string", internalType: "string" },
      { indexed: true, name: "id", type: "uint256", internalType: "uint256" },
    ],
    name: "URI",
    type: "event",
  },
] as const;