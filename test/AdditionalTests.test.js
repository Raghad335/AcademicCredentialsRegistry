const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Additional Edge Case Tests", function () {
    let registry;
    let admin;
    let issuer;
    let outsider;

    beforeEach(async function () {
        [admin, issuer, outsider] = await ethers.getSigners();

        const CredentialRegistry = await ethers.getContractFactory("CredentialRegistry");
        registry = await CredentialRegistry.deploy();
        await registry.waitForDeployment();
    });

    it("Should reject credential issuance by unauthorized users", async function () {
        const credentialId = ethers.keccak256(ethers.toUtf8Bytes("CRED-UNAUTHORIZED"));
        const credentialHash = ethers.keccak256(ethers.toUtf8Bytes("unauthorized.pdf"));

        await expect(
            registry.connect(outsider).issueCredential(credentialId, credentialHash)
        ).to.be.revertedWithCustomError(registry, "NotAuthorizedIssuer");
    });

    it("Should reject adding the zero address as an issuer", async function () {
        await expect(
            registry.connect(admin).addIssuer(ethers.ZeroAddress)
        ).to.be.revertedWithCustomError(registry, "InvalidIssuerAddress");
    });

    it("Should reject adding an already authorized issuer", async function () {
        await registry.connect(admin).addIssuer(issuer.address);

        await expect(
            registry.connect(admin).addIssuer(issuer.address)
        ).to.be.revertedWithCustomError(registry, "IssuerAlreadyAuthorized");
    });

    it("Should reject removing a zero address or unauthorized issuer", async function () {
        await expect(
            registry.connect(admin).removeIssuer(ethers.ZeroAddress)
        ).to.be.revertedWithCustomError(registry, "InvalidIssuerAddress");

        await expect(
            registry.connect(admin).removeIssuer(outsider.address)
        ).to.be.revertedWithCustomError(registry, "IssuerNotAuthorized");
    });
});
