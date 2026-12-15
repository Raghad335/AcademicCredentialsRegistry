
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
    // Gas: issuer (20 bytes) + issuedAt (8 bytes) + status (1 byte) are packed
    // into ONE storage slot, so the struct uses 2 slots instead of 4.
    struct Credential {
        bytes32 credentialHash;
        address issuer;
        uint64 issuedAt;
        CredentialStatus status;
    }

    // Credential storage
    mapping(bytes32 => Credential) private credentials;
//Tracks used document hashes to block the same document under a new ID
     mapping(bytes32 => bool) private usedCredentialHashes;

    // Role state variables
    // Gas: immutable is stored in the bytecode, so reading it costs no SLOAD
    address public immutable admin;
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
    // Gas: custom errors are cheaper than revert strings (smaller bytecode, less revert data)
    error NotAdmin();
    error NotAuthorizedIssuer();
    error InvalidIssuerAddress();
    error IssuerAlreadyAuthorized();
    error IssuerNotAuthorized();
    error InvalidCredentialId();
    error InvalidCredentialHash();
    error CredentialAlreadyExists();
    error CredentialHashAlreadyUsed();
    error CredentialNotFound();
    error CredentialAlreadyRevoked();

        // Initialize the administrator
    constructor() {
        admin = msg.sender;
    }
// Access Control Modifiers

modifier onlyAdmin() {
    if (msg.sender != admin) revert NotAdmin();
    _;
}

modifier onlyIssuer() {
    if (!authorizedIssuers[msg.sender]) revert NotAuthorizedIssuer();
    _;
}
// Issuer Role Management

function addIssuer(address issuer) external onlyAdmin {
    if (issuer == address(0)) revert InvalidIssuerAddress();
    if (authorizedIssuers[issuer]) revert IssuerAlreadyAuthorized();

    authorizedIssuers[issuer] = true;

    emit IssuerAuthorized(issuer);
}

function removeIssuer(address issuer) external onlyAdmin {
    if (issuer == address(0)) revert InvalidIssuerAddress();
    if (!authorizedIssuers[issuer]) revert IssuerNotAuthorized();

    authorizedIssuers[issuer] = false;

    emit IssuerRemoved(issuer);
}
//Credential Issuance (Mayar)
function issueCredential(bytes32 credentialId, bytes32 credentialHash)
external
onlyIssuer
{
    if (credentialId == bytes32(0)) revert InvalidCredentialId();
    if (credentialHash == bytes32(0)) revert InvalidCredentialHash();
    if (credentials[credentialId].status != CredentialStatus.None) revert CredentialAlreadyExists();
    if (usedCredentialHashes[credentialHash]) revert CredentialHashAlreadyUsed();

    credentials[credentialId]=Credential({
        credentialHash: credentialHash, issuer: msg.sender, issuedAt: uint64(block.timestamp), status: CredentialStatus.Active
    });
    usedCredentialHashes[credentialHash] = true;
    emit CredentialIssued(credentialId, msg.sender);
}

// Credential Revocation
// Rules: admin only; the credential must exist (not None) and must still be Active.
// Revoked is a terminal state: a revoked credential can never be reactivated or revoked again.
function revokeCredential(bytes32 credentialId) external onlyAdmin {
    Credential storage credential = credentials[credentialId];
    // Gas: read the status from storage once and reuse the cached value
    CredentialStatus status = credential.status;

    if (status == CredentialStatus.None) revert CredentialNotFound();
    if (status == CredentialStatus.Revoked) revert CredentialAlreadyRevoked();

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
    if (credential.status == CredentialStatus.None) revert CredentialNotFound();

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
