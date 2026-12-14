```javascript
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Additional Edge Case Tests", function () {
    let registry;
    let admin;
    let issuer;
    let outsider;

    beforeEach(async function () {
        [admin, issuer, outsider] = await ethers.getSigners();

        const CredentialRegistry =
            await ethers.getContractFactory("CredentialRegistry");

        registry = await CredentialRegistry.deploy();
        await registry.waitForDeployment();
    });

    // Test 1: Unauthorized users cannot issue credentials
    it("Should reject credential issuance by unauthorized users", async function () {
        const credentialId = ethers.keccak256(
            ethers.toUtf8Bytes("CRED-UNAUTHORIZED")
        );

        const credentialHash = ethers.keccak256(
            ethers.toUtf8Bytes("unauthorized.pdf")
        );

        await expect(
            registry.connect(outsider).issueCredential(
                credentialId,
                credentialHash
            )
        ).to.be.revertedWith("Only authorized issuer allowed");
    });

    // Test 2: Admin cannot add the zero address
    it("Should reject adding the zero address as an issuer", async function () {
        await expect(
            registry.connect(admin).addIssuer(ethers.ZeroAddress)
        ).to.be.revertedWith("Invalid issuer address");
    });

    // Test 3: Admin cannot authorize the same issuer twice
    it("Should reject adding an already authorized issuer", async function () {
        await registry.connect(admin).addIssuer(issuer.address);

        await expect(
            registry.connect(admin).addIssuer(issuer.address)
        ).to.be.revertedWith("Issuer already authorized");
    });

    // Test 4: Admin cannot remove an invalid or unauthorized issuer
    it("Should reject removing a zero address or unauthorized issuer", async function () {
        await expect(
            registry.connect(admin).removeIssuer(ethers.ZeroAddress)
        ).to.be.revertedWith("Invalid issuer address");

        await expect(
            registry.connect(admin).removeIssuer(outsider.address)
        ).to.be.revertedWith("Issuer not authorized");
    });
});
```
