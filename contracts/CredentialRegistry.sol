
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
}
