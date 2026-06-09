// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/ConditionalTokens.sol";
import "../src/BinaryFPMM.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract DeployNewMarket is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        string memory questionString = vm.envString("QUESTION_STRING");

        vm.startBroadcast(deployerPrivateKey);

        address ctfAddress = 0x7ff999704eb3617E705117834675d1a7adEf3758; 
        address usdcAddress = 0x3600000000000000000000000000000000000000; // Correct canonical USDC precompile
        ConditionalTokens ctf = ConditionalTokens(ctfAddress);

        bytes32 questionId = keccak256(abi.encodePacked(questionString)); 
    uint256 initialLiquidity = 10 * 10**6; // 10 USDC (10,000,000 base units)

        // 3. PREPARE THE MARKET IN THE VAULT
        ctf.prepareCondition(msg.sender, questionId, 2);
        bytes32 conditionId = ctf.getConditionId(msg.sender, questionId, 2);

        // 4. DEPLOY THE AUTOMATED MARKET MAKER FOR THIS BET
        BinaryFPMM fpmm = new BinaryFPMM(ctfAddress, usdcAddress, conditionId, 100);

        // 5. COMMENTED OUT TO BYPASS FOUNDRY SIMULATION PRECOMPILE LIMITATION:
        // usdc.approve(address(fpmm), initialLiquidity);
        // fpmm.addLiquidity(initialLiquidity);

        console.log("-----------------------------------------");
        console.log("Market Question:", questionString);
        console.log("Deployed FPMM Address:", address(fpmm));
        console.log("-----------------------------------------");
        
        vm.stopBroadcast();
    }
}