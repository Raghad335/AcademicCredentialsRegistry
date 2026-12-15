const { expect } = require("chai");
const { ethers } = require("hardhat");

// Security tests (Student 6 - Security Audit)
// Each test proves one attack scenario against the registry is blocked.
describe("Security Audit Tests", function () {
    let registry;
    let admin;
    let issuer;
    let issuer2;

    const credentialId = ethers.keccak256(ethers.toUtf8Bytes("CRED-2026-0001"));
    const credentialHash = ethers.keccak256(ethers.toUtf8Bytes("degree.pdf|salt-123"));
    const otherId = ethers.keccak256(ethers.toUtf8Bytes("CRED-2026-0002"));
    const otherHash = ethers.keccak256(ethers.toUtf8Bytes("other.pdf|salt-456"));

    const REVOKED = 2n;

    beforeEach(async function () {
        [admin, issuer, issuer2] = await ethers.getSigners();

        const CredentialRegistry = await ethers.getContractFactory("CredentialRegistry");
        registry = await CredentialRegistry.deploy();
        await registry.waitForDeployment();

        await registry.connect(admin).addIssuer(issuer.address);
        await registry.connect(admin).addIssuer(issuer2.address);
        await registry.connect(issuer).issueCredential(credentialId, credentialHash);
    });

    // S1: A removed (e.g. compromised) issuer loses its power immediately
    it("Should block a removed issuer from issuing new credentials", async function () {
        await registry.connect(admin).removeIssuer(issuer.address);

        await expect(
            registry.connect(issuer).issueCredential(otherId, otherHash)
        ).to.be.revertedWithCustomError(registry, "NotAuthorizedIssuer");
    });

    // S2: One issuer cannot overwrite (hijack) a credential issued by another issuer
    it("Should prevent another issuer from overwriting an existing credential", async function () {
        await expect(
            registry.connect(issuer2).issueCredential(credentialId, otherHash)
        ).to.be.revertedWithCustomError(registry, "CredentialAlreadyExists");

        const stored = await registry.getCredential(credentialId);
        expect(stored.issuer).to.equal(issuer.address);
        expect(stored.credentialHash).to.equal(credentialHash);
    });

    // S3: A revoked degree cannot be "revived" by re-issuing the same document under a new ID
    it("Should not allow a revoked document to be re-issued under a new ID", async function () {
        await registry.connect(admin).revokeCredential(credentialId);

        await expect(
            registry.connect(issuer).issueCredential(otherId, credentialHash)
        ).to.be.revertedWithCustomError(registry, "CredentialHashAlreadyUsed");

        expect(await registry.verifyCredential(credentialId, credentialHash)).to.equal(false);
        const stored = await registry.getCredential(credentialId);
        expect(stored.status).to.equal(REVOKED);
    });

    // S4: Forged / tampered documents and unknown IDs never verify as valid
    it("Should reject forged hashes and unknown credential IDs in verification", async function () {
        const forgedHash = ethers.keccak256(ethers.toUtf8Bytes("degree.pdf|edited-grade"));

        expect(await registry.verifyCredential(credentialId, forgedHash)).to.equal(false);
        expect(await registry.verifyCredential(otherId, credentialHash)).to.equal(false);
        expect(await registry.verifyCredential(credentialId, credentialHash)).to.equal(true);
    });
});
