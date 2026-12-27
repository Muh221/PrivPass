//SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";

contract PrivPass is Ownable {
    bytes32 public merkleRoot;

    mapping(bytes32 => mapping(bytes32 => bool)) public usedNullifiers;

    event MerkleRootUpdated(bytes32 indexed newRoot, uint256 timestamp);

    event EligibilityVerified(
        bytes32 indexed eventId,
        bytes32 nullifierHash,
        uint256 timestamp
    );

    constructor() Ownable(msg.sender) {}

    function updateMerkleRoot(bytes32 _newRoot) external onlyOwner {
        merkleRoot = _newRoot;

        emit MerkleRootUpdated(_newRoot, block.timestamp);
    }

    function verifyEligibility(
        bytes32 eventId,
        bytes32 leaf,
        bytes32[] calldata proof
    ) external {
        require(
            MerkleProof.verify(proof, merkleRoot, leaf),
            "Invalid or revoked proof"
        );

        bytes32 nullifierHash = keccak256(abi.encodePacked(leaf, eventId));

        require(
            !usedNullifiers[eventId][nullifierHash],
            "Already used for this event"
        );

        usedNullifiers[eventId][nullifierHash] = true;

        emit EligibilityVerified(eventId, nullifierHash, block.timestamp);
    }

    function checkProofView(
        bytes32 eventId,
        bytes32 leaf,
        bytes32[] calldata proof
    ) external view returns (bool valid, bool used) {
        valid = MerkleProof.verify(proof, merkleRoot, leaf);

        bytes32 nullifierHash = keccak256(abi.encodePacked(leaf, eventId));

        used = usedNullifiers[eventId][nullifierHash];
    }
}
