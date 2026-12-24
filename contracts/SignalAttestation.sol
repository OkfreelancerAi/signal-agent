// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title SignalAttestation
 * @notice Onchain registry for Signal Agent results + 48h refund window.
 */
contract SignalAttestation {
    address public owner;
    address public immutable usdc;

    uint256 public constant PRICE = 3_500_000; // 3.50 USDC
    uint256 public constant REFUND_WINDOW = 48 hours;

    struct Record {
        address payer;
        bytes32 resultHash;
        string verdict;
        uint8 confidence;
        uint256 paidAt;
        bool refunded;
        string uri;
    }

    mapping(bytes32 => Record) public records;
    mapping(address => uint256) public totalPaidBy;
    uint256 public totalRevenue;
    uint256 public totalRefunded;

    event SignalRecorded(bytes32 indexed requestId, address indexed payer, bytes32 resultHash, string verdict, uint8 confidence, uint256 timestamp);
    event Refunded(bytes32 indexed requestId, address indexed payer, uint256 amount);

    modifier onlyOwner() {
        require(msg.sender == owner, "not owner");
        _;
    }

    constructor(address _usdc) {
        owner = msg.sender;
        usdc = _usdc;
    }

    function recordSignal(
        bytes32 requestId,
        address payer,
        bytes32 resultHash,
        string calldata verdict,
        uint8 confidence,
        string calldata uri
    ) external onlyOwner {
        require(records[requestId].paidAt == 0, "already recorded");
        require(confidence <= 100, "bad confidence");

        records[requestId] = Record({
            payer: payer,
            resultHash: resultHash,
            verdict: verdict,
            confidence: confidence,
            paidAt: block.timestamp,
            refunded: false,
            uri: uri
        });

        totalPaidBy[payer] += PRICE;
        totalRevenue += PRICE;

        emit SignalRecorded(requestId, payer, resultHash, verdict, confidence, block.timestamp);
    }

    function markRefunded(bytes32 requestId) external onlyOwner {
        Record storage r = records[requestId];
        require(r.paidAt != 0, "not found");
        require(!r.refunded, "already refunded");
        require(block.timestamp <= r.paidAt + REFUND_WINDOW, "window closed");

        r.refunded = true;
        totalRefunded += PRICE;
        totalRevenue -= PRICE;

        emit Refunded(requestId, r.payer, PRICE);
    }

    function getRecord(bytes32 requestId) external view returns (Record memory) {
        return records[requestId];
    }

    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "zero");
        owner = newOwner;
    }
}
