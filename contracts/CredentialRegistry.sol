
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
        bytes32 indexed credentialId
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
}
