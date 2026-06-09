// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script} from "forge-std/Script.sol";
import {PredictionMarket} from "../src/PredictionMarket.sol";

contract DeployPredictionMarket is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        // Deploying with your wallet as the initial treasury address
        address initialTreasury = vm.addr(deployerPrivateKey);
        new PredictionMarket(initialTreasury);

        vm.stopBroadcast();
    }
}