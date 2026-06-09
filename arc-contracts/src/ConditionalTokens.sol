// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
// You will need to install OpenZeppelin for the actual ERC1155 implementation
// forge install OpenZeppelin/openzeppelin-contracts
import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";

contract ConditionalTokens is ERC1155 {
    // A Condition represents the actual event (e.g., "Will BTC hit 100k?")
    struct Condition {
        address oracle;     // Who is allowed to resolve this?
        uint256 outcomes;   // Number of outcomes (2 for binary YES/NO)
        bool resolved;
        uint256[] payoutNumerators; // [1, 0] for YES, [0, 1] for NO
    }

    mapping(bytes32 => Condition) public conditions;

    // conditionId => questionId
    event ConditionPreparation(bytes32 indexed conditionId, address indexed oracle, bytes32 indexed questionId, uint256 outcomeSlotCount);
    event ConditionResolution(bytes32 indexed conditionId, address indexed oracle, bytes32 indexed questionId, uint256 outcomeSlotCount, uint256[] payoutNumerators);
    event PositionSplit(address indexed stakeholder, IERC20 collateralToken, bytes32 indexed conditionId, uint256 amount);
    event PositionsRedeemed(address indexed stakeholder, IERC20 collateralToken, bytes32 indexed conditionId, uint256 payout);

    constructor() ERC1155("https://your-api.com/metadata/{id}.json") {}

    /**
     * @notice Computes the unique ID for a market condition
     */
    function getConditionId(address oracle, bytes32 questionId, uint256 outcomeSlotCount) public pure returns (bytes32) {
        return keccak256(abi.encodePacked(oracle, questionId, outcomeSlotCount));
    }

    /**
     * @notice Computes the ERC1155 Token ID for a specific outcome of a condition
     * For binary, index 0 = YES, index 1 = NO
     */
    function getPositionId(IERC20 collateralToken, bytes32 conditionId, uint256 index) public pure returns (uint256) {
        return uint256(keccak256(abi.encodePacked(collateralToken, conditionId, index)));
    }

    /**
     * @notice Step 1: Prepare the market
     */
    function prepareCondition(address oracle, bytes32 questionId, uint256 outcomeSlotCount) external {
        require(outcomeSlotCount <= 256, "Too many outcomes"); // Polymarket max is usually lower, 2 for binary
        bytes32 conditionId = getConditionId(oracle, questionId, outcomeSlotCount);
        require(conditions[conditionId].outcomes == 0, "Condition already prepared");

        conditions[conditionId] = Condition({
            oracle: oracle,
            outcomes: outcomeSlotCount,
            resolved: false,
            payoutNumerators: new uint256[](0)
        });

        emit ConditionPreparation(conditionId, oracle, questionId, outcomeSlotCount);
    }

    /**
     * @notice Step 2: Split collateral into outcome tokens (e.g., 1 USDC -> 1 YES + 1 NO)
     * This is how shares are minted into existence. 
     */
    function splitPosition(
        IERC20 collateralToken,
        bytes32 conditionId,
        uint256 amount
    ) external {
        Condition memory condition = conditions[conditionId];
        require(condition.outcomes > 0, "Condition not prepared");
        require(!condition.resolved, "Condition resolved");

        // Take the USDC from the user
        require(collateralToken.transferFrom(msg.sender, address(this), amount), "Transfer failed");

        // Mint 1 of EACH outcome token to the user
        // If it's a binary market, they get `amount` YES tokens and `amount` NO tokens
        for (uint256 i = 0; i < condition.outcomes; i++) {
            uint256 positionId = getPositionId(collateralToken, conditionId, i);
            _mint(msg.sender, positionId, amount, "");
        }

        emit PositionSplit(msg.sender, collateralToken, conditionId, amount);
    }

    /**
     * @notice Step 3: Resolve the market
     * @param payouts [1, 0] means YES won. [0, 1] means NO won.
     */
    function reportPayouts(bytes32 questionId, uint256[] calldata payouts) external {
        bytes32 conditionId = getConditionId(msg.sender, questionId, payouts.length);
        Condition storage condition = conditions[conditionId];

        require(condition.outcomes > 0, "Condition not prepared");
        require(!condition.resolved, "Already resolved");
        require(condition.oracle == msg.sender, "Only oracle can resolve");
        require(payouts.length == condition.outcomes, "Invalid payouts length");

        // Ensure payouts sum to 1 (or a scaling factor for fractional resolutions)
        uint256 sum = 0;
        for (uint256 i = 0; i < payouts.length; i++) {
            sum += payouts[i];
        }
        require(sum == 1, "Payouts must sum to 1");

        condition.resolved = true;
        condition.payoutNumerators = payouts;

        emit ConditionResolution(conditionId, msg.sender, questionId, condition.outcomes, payouts);
    }

    /**
     * @notice Step 4: Winners burn their correct tokens to claim USDC
     */
    function redeemPositions(IERC20 collateralToken, bytes32 conditionId) external {
        Condition memory condition = conditions[conditionId];
        require(condition.resolved, "Condition not resolved");

        uint256 totalPayout = 0;

        for (uint256 i = 0; i < condition.outcomes; i++) {
            uint256 payoutNumerator = condition.payoutNumerators[i];
            if (payoutNumerator > 0) {
                uint256 positionId = getPositionId(collateralToken, conditionId, i);
                uint256 balance = balanceOf(msg.sender, positionId);

                if (balance > 0) {
                    // Burn the winning shares
                    _burn(msg.sender, positionId, balance);
                    // Calculate payout: balance * payoutNumerator (which is 1 for a binary win)
                    totalPayout += balance * payoutNumerator;
                }
            }
        }

        require(totalPayout > 0, "Nothing to redeem");

        // Give them back the USDC collateral
        require(collateralToken.transfer(msg.sender, totalPayout), "Transfer failed");

        emit PositionsRedeemed(msg.sender, collateralToken, conditionId, totalPayout);
    }
}