const hre = require("hardhat");

async function main() {
  const PrivPass = await hre.ethers.getContractFactory("PrivPass");
  const privPass = await PrivPass.deploy();

  await privPass.waitForDeployment();

  console.log("PrivPass deployed successfully!");
  console.log("Contract address:", await privPass.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
