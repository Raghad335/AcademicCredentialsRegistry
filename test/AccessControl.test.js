const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Access Control and Role Management", function () {
let registry;
let admin;
let issuer;
let unauthorizedUser;

beforeEach(async function () {
    [admin, issuer, unauthorizedUser] = await ethers.getSigners();

    const CredentialRegistry = await ethers.getContractFactory(
        "CredentialRegistry"
    );

    registry = await CredentialRegistry.deploy();
    await registry.waitForDeployment();
});

// T1: Admin can authorize an issuer
it("Should allow admin to add an issuer", async function () {
    await expect(
        registry.connect(admin).addIssuer(issuer.address)
    ).to.emit(registry, "IssuerAuthorized")
        .withArgs(issuer.address);

    expect(
        await registry.authorizedIssuers(issuer.address)
    ).to.equal(true);
});

// T2: Unauthorized access must be rejected
it("Should reject non-admin role management", async function () {
    await expect(
        registry.connect(unauthorizedUser).addIssuer(issuer.address)
    ).to.be.revertedWithCustomError(registry, "NotAdmin");

    await registry.connect(admin).addIssuer(issuer.address);

    await expect(
        registry.connect(unauthorizedUser).removeIssuer(issuer.address)
    ).to.be.revertedWithCustomError(registry, "NotAdmin");

    expect(
        await registry.authorizedIssuers(issuer.address)
    ).to.equal(true);
});

// T3: Admin can remove an issuer
it("Should allow admin to remove an issuer", async function () {
    await registry.connect(admin).addIssuer(issuer.address);

    await expect(
        registry.connect(admin).removeIssuer(issuer.address)
    ).to.emit(registry, "IssuerRemoved")
        .withArgs(issuer.address);

    expect(
        await registry.authorizedIssuers(issuer.address)
    ).to.equal(false);
});
});