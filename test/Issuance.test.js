const {expect} = require("chai");
const {ethers} = require("hardhat");
describe("Credential  Issuance", function(){
let regisrty;
let admin;
let issuer;

const CredentialId =ethers.keccak256(ethers.toUtf8Bytes("CRED-2026-0001"));
const CredentialHash =ethers.keccak256(ethers.toUtf8Bytes("degree.pdf|salt-123"));

beforeEach(async function () {
    [admin, issuer] = await ethers.getSigners();
    const CredentialRegistry = await ethers.getContractFactory("CredentialRegistry");
    regisrty=await CredentialRegistry.deploy();
    await regisrty.waitForDeployment();
    await regisrty.connect(admin).addIssuer(issuer.address);

});

it("Should allow an authorized issuer to issue a credential", async function(){
    await expect(regisrty.connect(issuer).issueCredential(CredentialId, CredentialHash)
    ).to.emit(regisrty, "CredentialIssued")  
        .withArgs(CredentialId, issuer.address);

});

it("Should reject duplicate credentials", async function(){
    await regisrty.connect(issuer).issueCredential(CredentialId, CredentialHash);
    await expect(regisrty.connect(issuer).issueCredential(CredentialId, CredentialHash)
    ).to.be.revertedWithCustomError(regisrty, "CredentialAlreadyExists");
   const otherId= ethers.keccak256(ethers.toUtf8Bytes("CRED-2026-0002"));
   await expect(regisrty.connect(issuer).issueCredential(otherId, CredentialHash)
    ).to.be.revertedWithCustomError(regisrty, "CredentialHashAlreadyUsed"); 
});

it("Should reject zero ID or zero hash", async function(){
    await expect(regisrty.connect(issuer).issueCredential(ethers.ZeroHash, CredentialHash)
    ).to.be.revertedWithCustomError(regisrty, "InvalidCredentialId");

   await expect(regisrty.connect(issuer).issueCredential(CredentialId, ethers.ZeroHash)
    ).to.be.revertedWithCustomError(regisrty, "InvalidCredentialHash"); 
});
});
