
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract CredentialRegistry {

    // Credential states
    enum CredentialStatus {
        None,
        Active,
        Revoked
    }

    // Credential data structure
    struct Credential {
        bytes32 credentialHash;
        address issuer;
        uint256 issuedAt;
        CredentialStatus status;
    }

    // Credential storage
    mapping(bytes32 => Credential) private credentials;
//Tracks used document hashes to block the same document under a new ID
     mapping(bytes32 => bool) private usedCredentialHashes;

    // Role state variables
    address public admin;
    mapping(address => bool) public authorizedIssuers;

    // Events
    event CredentialIssued(
        bytes32 indexed credentialId,
        address indexed issuer
    );

    event CredentialRevoked(
        bytes32 indexed credentialId,
        address indexed revokedBy,
        uint256 revokedAt
    );

    event IssuerAuthorized(
        address indexed issuer
    );

    event IssuerRemoved(
        address indexed issuer
    );
        // Initialize the administrator
    constructor() {
        admin = msg.sender;
    }
// Access Control Modifiers

modifier onlyAdmin() {
    require(msg.sender == admin, "Only admin allowed");
    _;
}

modifier onlyIssuer() {
    require(authorizedIssuers[msg.sender], "Only authorized issuer allowed");
    _;
}
// Issuer Role Management

function addIssuer(address issuer) external onlyAdmin {
    require(issuer != address(0), "Invalid issuer address");
    require(!authorizedIssuers[issuer], "Issuer already authorized");

    authorizedIssuers[issuer] = true;

    emit IssuerAuthorized(issuer);
}

function removeIssuer(address issuer) external onlyAdmin {
    require(issuer != address(0), "Invalid issuer address");
    require(authorizedIssuers[issuer], "Issuer not authorized");

    authorizedIssuers[issuer] = false;

    emit IssuerRemoved(issuer);
}
//Credential Issuance (Mayar)
function issueCredential(bytes32 credentialId, bytes32 credentialHash)
external
onlyIssuer
{
    require(credentialId != bytes32(0), "Invalid credential ID");
    require(credentialHash != bytes32(0), "Invalid credential hash");
    require(credentials[credentialId].status==CredentialStatus.None, "Credential already exists");
    require(!usedCredentialHashes[credentialHash], "Credential hash already used");

    credentials[credentialId]=Credential({
        credentialHash: credentialHash, issuer: msg.sender, issuedAt: block.timestamp, status: CredentialStatus.Active
    });
    usedCredentialHashes[credentialHash] = true;
    emit CredentialIssued(credentialId, msg.sender);
}

// Credential Revocation
// Rules: admin only; the credential must exist (not None) and must still be Active.
// Revoked is a terminal state: a revoked credential can never be reactivated or revoked again.
function revokeCredential(bytes32 credentialId) external onlyAdmin {
    Credential storage credential = credentials[credentialId];

    require(credential.status != CredentialStatus.None, "Credential does not exist");
    require(credential.status != CredentialStatus.Revoked, "Credential already revoked");

    credential.status = CredentialStatus.Revoked;

    emit CredentialRevoked(credentialId, msg.sender, block.timestamp);
}

// Credential Reading (public)
// Reverts for unknown IDs so a verifier cannot confuse "not issued" with an empty record.
function getCredential(bytes32 credentialId)
external
view
returns (
    bytes32 credentialHash,
    address issuer,
    uint256 issuedAt,
    CredentialStatus status
)
{
    Credential storage credential = credentials[credentialId];
    require(credential.status != CredentialStatus.None, "Credential does not exist");

    return (
        credential.credentialHash,
        credential.issuer,
        credential.issuedAt,
        credential.status
    );
}

// Credential Verification (public, read-only)
// Valid only if the credential exists, is Active, and the supplied hash matches the stored hash.
// Returns false (instead of reverting) for unknown, revoked or tampered credentials.
function verifyCredential(bytes32 credentialId, bytes32 credentialHash)
external
view
returns (bool)
{
    Credential storage credential = credentials[credentialId];

    return credential.status == CredentialStatus.Active
        && credential.credentialHash == credentialHash;
}
}
