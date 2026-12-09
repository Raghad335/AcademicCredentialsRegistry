
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CredentialRegistry - Initialization", function () {

    let registry;
    let admin;
    let issuer;

    beforeEach(async function () {
        [admin, issuer] = await ethers.getSigners();

        const CredentialRegistry =
            await ethers.getContractFactory("CredentialRegistry");

        registry = await CredentialRegistry.deploy();
        await registry.waitForDeployment();
    });

    // Test 1: Administrator initialization
    it("Should set the deployer as admin", async function () {
        expect(await registry.admin()).to.equal(admin.address);
    });

    // Test 2: Initial issuer mapping state
    it("Should have no authorized issuers initially", async function () {
        expect(
            await registry.authorizedIssuers(issuer.address)
        ).to.equal(false);
    });

});
