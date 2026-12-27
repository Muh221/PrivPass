
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("PrivPass", function () {
  async function deployContract() {
    const [owner, other] = await ethers.getSigners();

    const PrivPass = await ethers.getContractFactory("PrivPass");
    const privPass = await PrivPass.deploy();

    const leaf = ethers.keccak256(ethers.toUtf8Bytes("student1"));
    const root = leaf;
    const eventId = ethers.id("Technology Summit");

    await privPass.updateMerkleRoot(root);

    return { privPass, owner, other, leaf, root, eventId };
  }

  it("should verify a valid proof", async function () {
    const { privPass, leaf, eventId } = await deployContract();

    await expect(
      privPass.verifyEligibility(eventId, leaf, [])
    ).to.emit(privPass, "EligibilityVerified");
  });

  it("should prevent using the same proof twice for one event", async function () {
    const { privPass, leaf, eventId } = await deployContract();

    await privPass.verifyEligibility(eventId, leaf, []);

    await expect(
      privPass.verifyEligibility(eventId, leaf, [])
    ).to.be.revertedWith("Already used for this event");
  });

  it("should reject an invalid proof", async function () {
    const { privPass, eventId } = await deployContract();

    const wrongLeaf = ethers.keccak256(
      ethers.toUtf8Bytes("wrong student")
    );

    await expect(
      privPass.verifyEligibility(eventId, wrongLeaf, [])
    ).to.be.revertedWith("Invalid or revoked proof");
  });

  it("should allow only the owner to update the Merkle root", async function () {
    const { privPass, other } = await deployContract();

    const newRoot = ethers.keccak256(
      ethers.toUtf8Bytes("new root")
    );

    await expect(
      privPass.connect(other).updateMerkleRoot(newRoot)
    ).to.be.reverted;
  });

  it("should allow the same proof for a different event", async function () {
    const { privPass, leaf, eventId } = await deployContract();

    const anotherEvent = ethers.id("Workshop");

    await privPass.verifyEligibility(eventId, leaf, []);

    await expect(
      privPass.verifyEligibility(anotherEvent, leaf, [])
    ).to.emit(privPass, "EligibilityVerified");
  });
});
