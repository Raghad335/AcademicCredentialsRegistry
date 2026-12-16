## Deployment and Verification

The CredentialRegistry smart contract was successfully deployed using Hardhat and verified on Etherscan.

- Network: Ethereum Sepolia Testnet
- Solidity Version: 0.8.24
- Contract Name: CredentialRegistry
- Verification Status: Verified

### Contract Address
0x45E8165f9fb5A78f3c72a69a7734173d592e8ebd

### Etherscan Link
[View Verified Contract](https://sepolia.etherscan.io/address/0x45E8165f9fb5A78f3c72a69a7734173d592e8ebd#code)

### Successful Write Transactions
- addIssuer()
- issueCredential()
- revokeCredential()

## How to Run

Install dependencies:

    npm install

Compile the contract:

    npx hardhat compile

Run unit tests:

    npm test

Check test coverage:

    npm run coverage

### Sepolia Deployment

Create a local .env file using .env.example and provide the required environment variables.

    npx hardhat run scripts/deploy.js --network sepolia

Verify the newly deployed contract using its address:

    npx hardhat verify --network sepolia <CONTRACT_ADDRESS>
