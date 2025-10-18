// SPDX-License-Identifier: MIT
pragma solidity >=0.6.0 <0.8.0;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/**
 * @title MockERC20
 * @dev Simple ERC20 token for testing purposes
 */
contract MockERC20 is ERC20 {
    constructor(
        string memory name,
        string memory symbol,
        uint256 initialSupply
    ) ERC20(name, symbol) public {
        _mint(msg.sender, initialSupply);
    }

    /**
     * @dev Mint tokens for testing
     */
    function mint(address to, uint256 amount) public {
        _mint(to, amount);
    }
}

