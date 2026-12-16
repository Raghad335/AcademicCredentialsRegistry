# Academic Credentials Registry

An Ethereum-based Academic Credentials Registry developed as a group project for CYB433. The system enables authorized issuers to issue academic credentials and allows their authenticity to be verified using cryptographic hashes. It also supports credential revocation and role-based access control.

## Team Members

| Student Name | Student ID |
|--------------|------------|
| Ameera Kudimes Alharbi | 4454867 |
| Layan Faisal Alaboudi | 4454418 |
| Layan Sultan Alhussaini | 4453398 |
| Mayar Abdulaziz Alahmadi | 4454828 |
| Nujood Abdulrahman Aljohani | 4454690 |
| Raghad Jazaa Aljohani | 4456727 |
| Rose Bader Almohammadi | 4456489 |
| Samaher Saleem Althubyani | 4454974 |

## Project Features

- Role-based access control for administrators and issuers.
- Authorization and removal of credential issuers.
- Academic credential issuance.
- Credential verification using cryptographic hashes.
- Credential revocation by the administrator.
- Prevention of duplicate credentials.
- Protection of student privacy through hash-based storage.

## Technologies Used

- Solidity 0.8.24
- Hardhat
- JavaScript
- Node.js
- Ethers.js
- Ethereum Sepolia Testnet
- Etherscan
- GitHub Codespaces

## Project Structure

| Directory | Description |
|-----------|-------------|
| contracts/ | Solidity smart contracts |
| scripts/ | Deployment scripts |
| test/ | Smart contract unit tests |
| audit/ | Security audit results |
| diagrams/ | System architecture and lifecycle diagrams |
| gas/ | Gas consumption and optimization results |
| report/ | Project documentation |

## How to Run

### 1. Install Dependencies

```bash
npm install
```

### 2. Compile the Smart Contract

```bash
npx hardhat compile
```

### 3. Run Unit Tests

```bash
npm test
```

### 4. Check Test Coverage

```bash
npm run coverage
```

## Testing Results

All 20 unit tests passed successfully.

| Test Category | Passed Tests |
|---------------|--------------|
| Access Control and Role Management | 3 |
| Additional Edge Cases | 4 |
| Credential Issuance | 3 |
| Credential Verification and Revocation | 4 |
| Security Audit Tests | 4 |
| Contract Initialization | 2 |
| **Total** | **20** |

## Sepolia Deployment

Create a local `.env` file using `.env.example` and provide the required environment variables.

```env
PRIVATE_KEY=
SEPOLIA_RPC_URL=
ETHERSCAN_API_KEY=
```

Ensure that the deployment wallet contains sufficient Sepolia ETH to cover transaction fees.

Deploy the smart contract using the following command.

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

## Contract Verification

Verify the deployed smart contract on Etherscan using its contract address.

```bash
npx hardhat verify --network sepolia 0x45E8165f9fb5A78f3c72a69a7734173d592e8ebd
```

## Deployment Information

| Property | Details |
|----------|---------|
| Contract Name | CredentialRegistry |
| Network | Ethereum Sepolia Testnet |
| Solidity Version | 0.8.24 |
| Deployment Status | Successful |
| Verification Status | Verified |
| Unit Tests | 20 Passed |

### Contract Address

`0x45E8165f9fb5A78f3c72a69a7734173d592e8ebd`

### Verified Smart Contract

[View Verified Contract on Etherscan](https://sepolia.etherscan.io/address/0x45E8165f9fb5A78f3c72a69a7734173d592e8ebd#code)

### Deployment Transaction

[View Deployment Transaction](https://sepolia.etherscan.io/tx/0xb219aabd81fc747bf7dbb84e23989ce66b8a76c19ae9d21730c0a8e41596e7e1)

## On-Chain Transactions

The following three write operations were successfully executed on the Sepolia test network.

| Function | Description | Status |
|----------|-------------|--------|
| addIssuer() | Authorized a credential issuer | Successful |
| issueCredential() | Issued an academic credential | Successful |
| revokeCredential() | Revoked an active credential | Successful |

[View Contract Transactions on Etherscan](https://sepolia.etherscan.io/address/0x45E8165f9fb5A78f3c72a69a7734173d592e8ebd#transactions)

## Security and Privacy

The smart contract applies role-based access control to restrict sensitive operations. Academic credentials are represented using cryptographic hashes to avoid storing original academic documents on the blockchain.

Private keys and API keys must be stored locally in the `.env` file and must never be committed to the repository.

## Course Information

- **Course:** CYB433
- **Project:** Academic Credentials Registry
- **University:** Taibah University
- **Project Type:** Group Project
