// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract PredictionMarket {
    struct Market {
        uint256 id;
        string title;
        uint256 yesPool;
        uint256 noPool;
        bool resolved;
        bool result; // true = YES, false = NO
    }

    struct Bet {
        uint256 amount;
        bool predictedYes;
    }

    uint256 public marketCount;
    address public owner;
    address public treasury;

    mapping(uint256 => Market) public markets;
    mapping(address => mapping(uint256 => Bet)) public userBets;
    mapping(address => mapping(uint256 => bool)) public hasClaimed;

    // Events are crucial for your backend indexer to listen to later
    event MarketCreated(uint256 indexed id, string title);
    event BetPlaced(uint256 indexed marketId, address indexed user, uint256 amount, bool predictedYes);
    event MarketResolved(uint256 indexed id, bool result);
    event WinningsClaimed(uint256 indexed marketId, address indexed user, uint256 amount);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    constructor(address _treasury) {
        owner = msg.sender;
        treasury = _treasury;
    }

    function createMarket(string memory _title) external onlyOwner {
        marketCount++;
        markets[marketCount] = Market(marketCount, _title, 0, 0, false, false);
        emit MarketCreated(marketCount, _title);
    }

    function placeBet(uint256 _marketId, bool _predictYes) external payable {
        Market storage market = markets[_marketId];
        require(!market.resolved, "Market closed");
        require(msg.value > 0, "Must bet greater than 0");
        require(userBets[msg.sender][_marketId].amount == 0, "Already bet");

        // 1% platform fee in USDC native gas
        uint256 fee = msg.value / 100;
        uint256 betAmount = msg.value - fee;

        if (_predictYes) {
            market.yesPool += betAmount;
        } else {
            market.noPool += betAmount;
        }

        userBets[msg.sender][_marketId] = Bet(betAmount, _predictYes);
        payable(treasury).transfer(fee);

        emit BetPlaced(_marketId, msg.sender, betAmount, _predictYes);
    }

    function resolveMarket(uint256 _marketId, bool _result) external onlyOwner {
        Market storage market = markets[_marketId];
        require(!market.resolved, "Already resolved");
        
        market.resolved = true;
        market.result = _result;

        emit MarketResolved(_marketId, _result);
    }

    function claimWinnings(uint256 _marketId) external {
        // 1. CHECKS
        Market storage market = markets[_marketId];
        require(market.resolved, "Market not resolved yet");
        require(!hasClaimed[msg.sender][_marketId], "Already claimed");

        Bet memory userBet = userBets[msg.sender][_marketId];
        require(userBet.amount > 0, "No bet placed");
        require(userBet.predictedYes == market.result, "You lost the bet :(");

        uint256 winningPool = market.result ? market.yesPool : market.noPool;
        require(winningPool > 0, "Winning pool is empty");

        uint256 totalPool = market.yesPool + market.noPool;
        uint256 payout = (userBet.amount * totalPool) / winningPool;

        // 2. EFFECTS (Update state before transferring to prevent reentrancy)
        hasClaimed[msg.sender][_marketId] = true;

        // 3. INTERACTIONS (Transfer the money)
        payable(msg.sender).transfer(payout);

        emit WinningsClaimed(_marketId, msg.sender, payout);
    }
}