const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Credential Verification and Revocation", function () {
    let registry;
    let admin;
    let issuer;
    let outsider;

    const credentialId = ethers.keccak256(ethers.toUtf8Bytes("CRED-2026-0001"));
    const credentialHash = ethers.keccak256(ethers.toUtf8Bytes("degree.pdf|salt-123"));
    const unknownId = ethers.keccak256(ethers.toUtf8Bytes("CRED-2026-9999"));

    // Credential status enum values
    const ACTIVE = 1n;
    const REVOKED = 2n;

    beforeEach(async function () {
        [admin, issuer, outsider] = await ethers.getSigners();

        const CredentialRegistry = await ethers.getContractFactory("CredentialRegistry");
        registry = await CredentialRegistry.deploy();
        await registry.waitForDeployment();

        await registry.connect(admin).addIssuer(issuer.address);
        await registry.connect(issuer).issueCredential(credentialId, credentialHash);
    });

    // T1: Verification and reading of an active credential
    it("Should verify an active credential only with the matching hash", async function () {
        expect(await registry.connect(outsider).verifyCredential(credentialId, credentialHash)).to.equal(true);

        const tamperedHash = ethers.keccak256(ethers.toUtf8Bytes("degree-edited.pdf|salt-123"));
        expect(await registry.verifyCredential(credentialId, tamperedHash)).to.equal(false);
        expect(await registry.verifyCredential(unknownId, credentialHash)).to.equal(false);

        const [storedHash, storedIssuer, issuedAt, status] =
            await registry.connect(outsider).getCredential(credentialId);
        expect(storedHash).to.equal(credentialHash);
        expect(storedIssuer).to.equal(issuer.address);
        expect(issuedAt).to.be.greaterThan(0n);
        expect(status).to.equal(ACTIVE);

        await expect(registry.getCredential(unknownId)).to.be.revertedWithCustomError(registry, "CredentialNotFound");
    });

    // T2: Admin revokes an active credential
    it("Should allow admin to revoke an active credential and emit CredentialRevoked", async function () {
        const tx = await registry.connect(admin).revokeCredential(credentialId);
        const receipt = await tx.wait();
        const block = await ethers.provider.getBlock(receipt.blockNumber);

        await expect(tx)
            .to.emit(registry, "CredentialRevoked")
            .withArgs(credentialId, admin.address, block.timestamp);

        const [storedHash, storedIssuer, , status] = await registry.getCredential(credentialId);
        expect(status).to.equal(REVOKED);
        expect(storedHash).to.equal(credentialHash);
        expect(storedIssuer).to.equal(issuer.address);

        expect(await registry.verifyCredential(credentialId, credentialHash)).to.equal(false);
    });

    // T3: Invalid state transitions are rejected
    it("Should reject revoking a non-existent or already revoked credential", async function () {
        await expect(registry.connect(admin).revokeCredential(unknownId))
            .to.be.revertedWithCustomError(registry, "CredentialNotFound");

        await registry.connect(admin).revokeCredential(credentialId);

        await expect(registry.connect(admin).revokeCredential(credentialId))
            .to.be.revertedWithCustomError(registry, "CredentialAlreadyRevoked");

        // A revoked credential cannot be re-issued under the same ID (no reactivation)
        await expect(registry.connect(issuer).issueCredential(credentialId, credentialHash))
            .to.be.revertedWithCustomError(registry, "CredentialAlreadyExists");
    });

    // T4: Only the admin may revoke
    it("Should reject revocation by the issuer or any non-admin account", async function () {
        await expect(registry.connect(issuer).revokeCredential(credentialId))
            .to.be.revertedWithCustomError(registry, "NotAdmin");

        await expect(registry.connect(outsider).revokeCredential(credentialId))
            .to.be.revertedWithCustomError(registry, "NotAdmin");

        const [, , , status] = await registry.getCredential(credentialId);
        expect(status).to.equal(ACTIVE);
        expect(await registry.verifyCredential(credentialId, credentialHash)).to.equal(true);
    });
});
