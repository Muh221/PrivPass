# PrivPass

**Privacy-Preserving Digital Eligibility Verification**

## Live Links

-**Live Demo:** [PrivPass Live Demo](https://priv-pass.vercel.app/)

- **Sepolia Contract Address:** [0x8AB1c33d89393212bD49170F132C303342ae68B4](https://sepolia.etherscan.io/address/0x8AB1c33d89393212bD49170F132C303342ae68B4)
- **Etherscan:** [View PrivPass Contract on Sepolia](https://sepolia.etherscan.io/address/0x8AB1c33d89393212bD49170F132C303342ae68B4)

PrivPass is a blockchain-based application designed to verify whether a person is eligible for a particular event, service, or benefit without requiring them to reveal their full personal identity.

It uses Merkle proofs and event-specific nullifiers to support privacy-conscious verification and prevent the same proof from being reused for the same event.

PrivPass is designed as an independent solution that can be adapted by universities, organizations, and companies. The ASTU campus scenario is used as an initial demonstration.

## 1. The Problem

Traditional eligibility verification often requires people to share personal information repeatedly when accessing services, participating in events, or claiming benefits.

This creates several problems:

- Unnecessary exposure of personal information.
- Repeated identity checks.
- Difficulty preventing repeated use of the same eligibility proof.
- Limited privacy when multiple organizations need to verify eligibility.

PrivPass addresses these challenges by allowing a verifier to check eligibility using a cryptographic proof rather than requesting the person's complete identity.

## 2. Main Roles

PrivPass has three main roles:

### Registrar

The Registrar manages the eligibility records.

- Adds eligible students or users.
- Generates the eligibility data and Merkle root.
- Updates the eligibility records when necessary.
- Provides the information needed to generate private proofs.

### Student / User

The Student or User receives a private eligibility proof.

- Views their eligibility information.
- Selects an available event.
- Generates a QR-code proof.
- Presents the proof to a verifier without revealing their full identity.

### Verifier

The Verifier checks whether a submitted proof is valid.

- Scans a QR code or enters proof data manually.
- Checks the cryptographic proof.
- Confirms eligibility.
- Prevents the same proof from being used twice for the same event.

## 3. How PrivPass Works

The verification process follows these steps:

1. The Registrar adds eligible users.
2. The application generates cryptographic eligibility data.
3. A Merkle tree is created from the eligible records.
4. The Merkle root is used as the reference for verification.
5. A Student or User receives a QR-code proof.
6. The Verifier scans or enters the proof.
7. The smart contract checks the Merkle proof.
8. If the proof is valid and has not already been used for that event, verification succeeds.

### Verification Flow

```mermaid
flowchart TD
    A[Registrar] --> B[Add Eligible Users]
    B --> C[Generate Merkle Tree]
    C --> D[Update Merkle Root]
    D --> E[Student Receives Proof]
    E --> F[Generate QR Code]
    F --> G[Verifier Scans QR Code]
    G --> H[Verify Merkle Proof]
    H --> I{Proof Valid?}
    I -->|No| J[Reject Verification]
    I -->|Yes| K{Already Used?}
    K -->|Yes| L[Reject Duplicate Use]
    K -->|No| M[Accept Verification]
    M --> N[Record Nullifier On-Chain]
```

## 4. Screenshots

The following screenshots show the actual PrivPass application interface.

### Registrar Dashboard

![PrivPass Registrar Dashboard](docs/screenshots/registrar.png)

### Student QR Proof

![PrivPass Student QR Proof](docs/screenshots/student-qr.png)

### Verifier Dashboard

![PrivPass Verifier Dashboard](docs/screenshots/verifier.png)

## 5. Blockchain and Data Storage

PrivPass separates verification data from personal information.

### On-Chain Data

The smart contract stores:

- The current Merkle root.
- Used nullifiers associated with events.
- Verification and Merkle root update events.

The smart contract does not store users' names, student IDs, or personal records.

### Off-Chain Data

The application handles:

- User eligibility records.
- Private credentials and secrets.
- Merkle tree construction.
- Merkle proofs.
- QR-code generation and scanning.

The current frontend stores demonstration student records in browser local storage. This is suitable for the current prototype but is not a secure production storage solution.

## 6. Public vs. Permissioned Blockchain

| Feature      | Public Blockchain                 | Permissioned Blockchain             |
| ------------ | --------------------------------- | ----------------------------------- |
| Access       | Open to the public                | Restricted to approved participants |
| Transparency | Transactions are publicly visible | Access depends on permissions       |
| Control      | Distributed network participants  | Authorized organizations            |
| Privacy      | Requires careful privacy design   | Can provide controlled access       |
| Example      | Ethereum                          | Hyperledger Fabric                  |

PrivPass currently uses Ethereum-compatible smart contract technology and is designed to demonstrate privacy-conscious eligibility verification.

## 7. Technology Stack

| Technology    | Purpose                                             |
| ------------- | --------------------------------------------------- |
| React         | Frontend application                                |
| Vite          | Development server and build tool                   |
| JavaScript    | Application logic                                   |
| Solidity      | Smart contract development                          |
| Hardhat       | Smart contract compilation, testing, and deployment |
| Ethers.js     | Ethereum interaction library                        |
| OpenZeppelin  | Smart contract security utilities                   |
| MerkleTreeJS  | Merkle tree generation                              |
| HTML5 QR Code | QR-code scanning                                    |

## 8. Project Structure

```text
Muhaba-privpass/
├── contracts/
│   └── PrivPass.sol
├── docs/
│   └── screenshots/
│       ├── registrar.png
│       ├── student-qr.png
│       └── verifier.png
├── scripts/
│   └── deploy.cjs
├── test/
│   ├── Lock.js
│   └── PrivPass.test.cjs
├── src/
│   ├── App.jsx
│   ├── App.css
│   └── index.css
├── hardhat.config.cjs
├── index.html
├── package.json
├── .gitignore
└── README.md
```

## 9. Installation and Setup

### Requirements

Make sure the following tools are installed:

- Node.js
- npm
- Git

### Clone the Repository

```bash
git clone https://github.com/Muh221/PrivPass.git
cd PrivPass
```

### Install Dependencies

```bash
npm install
```

### Compile the Smart Contract

```bash
npx hardhat compile
```

### Run the Application

```bash
npm run dev
```

Open the local URL displayed in your terminal to access the application.

## 10. Testing

PrivPass uses Hardhat for smart contract testing.

Run the complete test suite:

```bash
npx hardhat test
```

The current test suite contains **14 passing tests**, including five PrivPass-specific tests covering:

- Successful verification of a valid Merkle proof.
- Prevention of repeated proof use for the same event.
- Rejection of invalid proofs.
- Owner-only Merkle root updates.
- Reuse of the same proof for a different event.

## 11. Local Smart Contract Deployment

To run a local blockchain:

**Terminal 1:**

```bash
npx hardhat node
```

Keep this terminal running.

**Terminal 2:**

```bash
npx hardhat run scripts/deploy.cjs --network localhost
```

The terminal displays the deployed contract address.

The local deployment is for development and testing. It is not a public blockchain deployment.

### Sepolia Deployment

Sepolia deployment can be configured using environment variables.

Create a `.env` file in the project root:

```env
SEPOLIA_RPC_URL=YOUR_SEPOLIA_RPC_URL
PRIVATE_KEY=YOUR_WALLET_PRIVATE_KEY
```

Never commit the `.env` file or share your private key.

After configuring the environment and funding the deployment wallet with Sepolia test ETH, run:

```bash
npx hardhat run scripts/deploy.cjs --network sepolia
```

**Sepolia Contract Address:**0x8AB1c33d89393212bD49170F132C303342ae68B4`

**Block Explorer:** [View PrivPass on Sepolia Etherscan](https://sepolia.etherscan.io/address/0x8AB1c33d89393212bD49170F132C303342ae68B4)

**Live Demo:** https://priv-pass.vercel.app/

## 12. Current Security Limitations

PrivPass demonstrates privacy-preserving eligibility verification, but the current prototype has limitations that must be addressed before production use.

### Local Storage

The frontend currently stores demonstration user records in browser local storage. This is not suitable for protecting sensitive production credentials.

### Registrar Trust

The Registrar controls eligibility records and Merkle root updates. A compromised or dishonest Registrar could introduce incorrect eligibility data.

### Nullifier Linkability

Nullifiers are derived internally from the eligibility leaf and event ID. This prevents repeated use for the same event, but the current design does not provide full unlinkability across different events.

### Revocation and Root Rotation

Updating the Merkle root changes the reference used for verification. A complete production revocation process requires careful handling of existing proofs and updated eligibility records.

### Frontend and Smart Contract Integration

The PrivPass frontend is integrated with a deployed smart contract on the Ethereum Sepolia test network. The application supports both real blockchain verification and Local Simulation as a demonstration fallback.

In real blockchain mode, MetaMask is used to connect the user's wallet and approve blockchain transactions. The application supports:

- Updating the Merkle Root on the Sepolia blockchain.
- Generating student Merkle proofs and QR codes through the frontend.
- Checking proof validity against the on-chain Merkle Root.
- Recording successful eligibility verification on the blockchain.
- Preventing the same credential from being used more than once for the same event.

Student registration, credential generation, and Merkle proof generation currently take place in the frontend. The smart contract handles Merkle Root updates and on-chain verification records.

The current implementation is a prototype. Secure backend storage, production-ready credential management, and independent security auditing remain necessary before production deployment.

### Production Security

The current implementation is a prototype. Independent security auditing, secure credential management, access-control improvements, and further privacy analysis are necessary before real-world deployment.

## 13. Future Improvements

Possible future improvements include:

- Upgrading the proof system using Circom or Noir to implement ZK-SNARK-based proofs for stronger privacy and unlinkability across different events.
- Implementing secure off-chain credential storage and backend services.
- Introducing stronger identity and credential management.
- Improving revocation and eligibility update mechanisms.
- Conducting independent smart contract security audits.
- Improving scalability and transaction efficiency.
- Supporting additional organizations and verification use cases.

## Author

**Muhaba Hassen**

GitHub: [@Muh221](https://github.com/Muh221)
