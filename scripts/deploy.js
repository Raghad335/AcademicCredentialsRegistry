const { ethers } = require("hardhat");

async function main() {
    const [deployer] = await ethers.getSigners();

    console.log("Deploying with account:", deployer.address);

    const Registry = await ethers.getContractFactory(
        "CredentialRegistry"
    );

    const registry = await Registry.deploy();

    console.log("Transaction Hash:",
        registry.deploymentTransaction().hash
    );

    await registry.waitForDeployment();

    console.log("Contract Address:",
        await registry.getAddress()
    );

    console.log("Deployment successful!");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
