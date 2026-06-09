// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC1155/utils/ERC1155Holder.sol";
import "./ConditionalTokens.sol";

/**
 * @title BinaryFPMM (Fixed Product Market Maker)
 * @notice Acts as an AMM and LP token for a specific binary (YES/NO) prediction market.
 */
contract BinaryFPMM is ERC20, ERC1155Holder {
    ConditionalTokens public conditionalTokens;
    IERC20 public collateralToken; // USDC
    
    bytes32 public conditionId;
    uint256 public yesTokenId;
    uint256 public noTokenId;

    uint256 public feeNumerator;
    uint256 public constant FEE_DENOMINATOR = 10000; // e.g., 100 = 1% fee

    event LiquidityAdded(address indexed provider, uint256 addedFunds, uint256 mintedLP);
    event LiquidityRemoved(address indexed provider, uint256 burnedLP, uint256 returnedFunds);
    event SharesBought(address indexed buyer, uint256 investmentAmount, bool isYes, uint256 sharesReceived);
    event SharesSold(address indexed seller, uint256 returnAmount, bool isYes, uint256 sharesSold);

    constructor(
        address _conditionalTokens,
        address _collateralToken,
        bytes32 _conditionId,
        uint256 _feeNumerator
    ) ERC20("Market LP Token", "MLP") {
        conditionalTokens = ConditionalTokens(_conditionalTokens);
        collateralToken = IERC20(_collateralToken);
        conditionId = _conditionId;
        feeNumerator = _feeNumerator;

        // In a binary market, 0 is usually YES, 1 is NO
        yesTokenId = conditionalTokens.getPositionId(collateralToken, conditionId, 0);
        noTokenId = conditionalTokens.getPositionId(collateralToken, conditionId, 1);

        // Approve the CTF to pull our USDC when we need to split positions
        collateralToken.approve(address(conditionalTokens), type(uint256).max);
    }

    /**
     * @notice Get current pool reserves of YES and NO tokens
     */
    function getReserves() public view returns (uint256 yesReserve, uint256 noReserve) {
        yesReserve = conditionalTokens.balanceOf(address(this), yesTokenId);
        noReserve = conditionalTokens.balanceOf(address(this), noTokenId);
    }

    /**
     * @notice Add USDC liquidity to the pool. Mints YES/NO pairs and issues LP tokens.
     */
    function addLiquidity(uint256 amount) external {
        require(amount > 0, "Amount must be > 0");

        // 1. Pull USDC from user
        require(collateralToken.transferFrom(msg.sender, address(this), amount), "Transfer failed");

        // 2. Split USDC into YES and NO tokens via CTF
        conditionalTokens.splitPosition(collateralToken, conditionId, amount);

        // 3. Calculate LP tokens to mint (simplified initial 1:1, then proportional)
        uint256 lpSupply = totalSupply();
        uint256 lpToMint;
        
        if (lpSupply == 0) {
            lpToMint = amount;
        } else {
            (uint256 yesReserve, ) = getReserves();
            // Subtracting the newly added amount to get the old reserve
            uint256 oldYesReserve = yesReserve - amount; 
            lpToMint = (amount * lpSupply) / oldYesReserve;
        }

        _mint(msg.sender, lpToMint);
        emit LiquidityAdded(msg.sender, amount, lpToMint);
    }

    /**
     * @notice Buy YES or NO shares using USDC
     * @param investmentAmount Amount of USDC to spend
     * @param isYes True if buying YES, False if buying NO
     * @param minSharesOut Slippage protection
     */
    function buy(uint256 investmentAmount, bool isYes, uint256 minSharesOut) external {
        require(investmentAmount > 0, "Must invest > 0");

        // Take fee
        uint256 fee = (investmentAmount * feeNumerator) / FEE_DENOMINATOR;
        uint256 investmentMinusFee = investmentAmount - fee;

        // 1. Pull USDC from buyer
        require(collateralToken.transferFrom(msg.sender, address(this), investmentAmount), "Transfer failed");

        // 2. Use the USDC to mint an equal amount of YES and NO tokens
        conditionalTokens.splitPosition(collateralToken, conditionId, investmentMinusFee);

        (uint256 yesReserve, uint256 noReserve) = getReserves();
        uint256 sharesToGive;

        // 3. Constant Product Math (x * y = k)
        // Note: reserves already include the newly minted tokens from step 2
        if (isYes) {
            uint256 oldK = (yesReserve - investmentMinusFee) * (noReserve - investmentMinusFee);
            uint256 newYesReserve = oldK / noReserve;
            sharesToGive = yesReserve - newYesReserve;
        } else {
            uint256 oldK = (yesReserve - investmentMinusFee) * (noReserve - investmentMinusFee);
            uint256 newNoReserve = oldK / yesReserve;
            sharesToGive = noReserve - newNoReserve;
        }

        require(sharesToGive >= minSharesOut, "Slippage too high");

        // 4. Transfer the purchased shares to the user
        uint256 targetTokenId = isYes ? yesTokenId : noTokenId;
        conditionalTokens.safeTransferFrom(address(this), msg.sender, targetTokenId, sharesToGive, "");

        emit SharesBought(msg.sender, investmentAmount, isYes, sharesToGive);
    }

    /**
     * @notice Sell YES or NO shares back to the AMM for USDC
     */
    function sell(uint256 sharesToSell, bool isYes, uint256 minUsdcOut) external {
        require(sharesToSell > 0, "Must sell > 0");

        uint256 targetTokenId = isYes ? yesTokenId : noTokenId;

        // 1. Pull the shares from the user into the AMM
        conditionalTokens.safeTransferFrom(msg.sender, address(this), targetTokenId, sharesToSell, "");

        (uint256 yesReserve, uint256 noReserve) = getReserves();
        uint256 usdcToReturn;

        // 2. Constant Product Math
        if (isYes) {
            uint256 oldK = (yesReserve - sharesToSell) * noReserve;
            uint256 newNoReserve = oldK / yesReserve;
            usdcToReturn = noReserve - newNoReserve;
        } else {
            uint256 oldK = yesReserve * (noReserve - sharesToSell);
            uint256 newYesReserve = oldK / noReserve;
            usdcToReturn = yesReserve - newYesReserve;
        }

        require(usdcToReturn >= minUsdcOut, "Slippage too high");

        // Take fee on the way out
        uint256 fee = (usdcToReturn * feeNumerator) / FEE_DENOMINATOR;
        uint256 usdcMinusFee = usdcToReturn - fee;

        // 3. The AMM now has paired YES/NO tokens, so we merge them back into USDC
        // This burns the shares and unlocks the USDC from the CTF core
        // (Merging logic isn't shown in the basic CTF snippet, but you can also just 
        // pay out from a USDC balance if the AMM holds the fees directly)
        
        // *For simplicity in this snippet, we assume the AMM pays from its own USDC balance 
        // generated by fees, or you implement `mergePositions` in CTF.*
        require(collateralToken.transfer(msg.sender, usdcMinusFee), "Transfer failed");

        emit SharesSold(msg.sender, usdcMinusFee, isYes, sharesToSell);
    }
}