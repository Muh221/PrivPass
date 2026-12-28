import { useEffect, useMemo, useRef, useState } from "react";
import { ethers } from "ethers";
import { MerkleTree } from "merkletreejs";
import { QRCodeSVG } from "qrcode.react";
import { Html5Qrcode, Html5QrcodeScanner } from "html5-qrcode";
import "./App.css";
import { connectWallet } from "./blockchain.js";

const keccak256 = ethers.keccak256;

function App() {
  async function handleConnectWallet() {
  try {
    setWalletError("");

    const { signer } = await connectWallet();
    const address = await signer.getAddress();

    setWalletAddress(address);
    setSimulateChain(false);
  } catch (error) {
    setWalletError(error.message);
  }
}
  const [tab, setTab] = useState("issuer");
  const [language, setLanguage] = useState("en");
  const [copiedButton, setCopiedButton] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [walletError, setWalletError] = useState("");
  const qrRef = useRef(null);
  const fileScannerRef = useRef(null);
  const [students, setStudents] = useState(() => {
    return JSON.parse(localStorage.getItem("astuStudents") || "[]");
  });
  const [issuerId, setIssuerId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [studentSecret, setStudentSecret] = useState("");

  const [issuedCredential, setIssuedCredential] = useState(null);
  const [rotatedCredentials, setRotatedCredentials] = useState([]);
  const [rootVersion, setRootVersion] = useState(1);

  const [selectedEvent, setSelectedEvent] = useState("CSEC_HACKATHON_2026");
  const eventId = ethers.id(selectedEvent);
  const [credential, setCredential] = useState(null);

  const [proofText, setProofText] = useState("");
  const [simulateChain, setSimulateChain] = useState(false);
  const [usedNullifiers, setUsedNullifiers] = useState([]);
  const [result, setResult] = useState(null);
  const [duplicateMessage, setDuplicateMessage] = useState("");
  const [scanActive, setScanActive] = useState(false);

  const text = {
    en: {
      issuer: "Registrar",
      student: "Student",
      verifier: "Verifier",
      title: "PrivPass",
      subtitle: "Privacy-preserving campus verification",
      statusLocal: "Local Simulation",
      issuerTitle: "Registrar Dashboard",
      copied: "Copied! ✓",
      issuerInfo: "Register students and manage the Merkle root.",
      studentId: "Student ID",
      addStudent: "Add Student",
      remove: "Remove",
      rotate: "Rotate Root",
      currentRoot: "Current Merkle Root",
      students: "Registered Students",
      noStudents: "No students registered yet.",
      issued: "Student credential created",
      saveSecret: "Give this secret to the student.",
      newCredentials: "New Student Credentials",
      shareNewSecret: "Share each new secret with its student.",
      studentTitle: "Private Student Credential",
      studentInfo: "Generate a QR proof without revealing your identity.",
      secret: "Your Secret",
      event: "Event ID (bytes32)",
      generate: "Generate QR Proof",
      privacy: "Privacy Preview",
      hiddenId: "Student ID: Hidden",
      hiddenSecret: "Secret: Hidden",
      hiddenInfoTitle: "Hidden Information",
      sharedInfoTitle: "Shared Proof Information",
      publicData: "Public proof data",
      verifierTitle: "Eligibility Verification",
      verifierInfo: "Scan a QR code or paste proof JSON.",
      paste: "Paste Proof JSON",
      scan: "Scan QR Code",
      uploadQr: "Upload QR Image",
      scanFileError: "Could not read a QR code from this image.",
      stopScan: "Stop Scanner",
      simulate: "Simulate Local Chain",
      verify: "Verify Proof",
      valid: "Proof is valid. Student is eligible.",
      invalid: "Invalid proof or outdated Merkle root.",
      alreadyUsed: "This credential has already been used for this event.",
      localOff: "Proof is valid. Local chain simulation is off.",
      language: "Language",
      emptyFields: "Please complete all required fields.",
      copySecret: "Copy Proof",
      rootVersion: "Root Version",
      noCredential: "Generate a proof to see your QR code.",
      rotateInfo:
        "Rotation changes all student secrets and invalidates old proofs.",
      duplicate: "This student is already registered.",
    },
    am: {
      issuer: "ሬጅስትራር",
      student: "ተማሪ",
      verifier: "አረጋጋጭ",
      title: "PrivPass",
      subtitle: "የግል የተማሪ ማረጋገጫ",
      statusLocal: "የአካባቢ ሙከራ",
      issuerTitle: "የሬጅስትራር ዳሽቦርድ",
      copied: "ተቀድቷል ✓",
      issuerInfo: "ተማሪዎችን ይመዝግቡ እና Merkle Root ያስተዳድሩ።",
      studentId: "የተማሪ መለያ",
      addStudent: "ተማሪ ጨምር",
      remove: "አስወግድ",
      rotate: "Root አድስ",
      currentRoot: "የአሁኑ Merkle Root",
      students: "የተመዘገቡ ተማሪዎች",
      noStudents: "እስካሁን ተማሪ አልተመዘገበም።",
      issued: "የተማሪ ማረጋገጫ ተፈጥሯል",
      saveSecret: "ይህን ሚስጥር ለተማሪው ይስጡ።",
      newCredentials: "አዲስ የተማሪ ማረጋገጫዎች",
      shareNewSecret: "እያንዳንዱን አዲስ ሚስጥር ለተማሪው ይስጡ።",
      studentTitle: "የተማሪ የግል ማረጋገጫ",
      studentInfo: "ማንነትዎን ሳያሳዩ QR ማረጋገጫ ይፍጠሩ።",
      secret: "ሚስጥርዎ",
      event: "የዝግጅት ID (bytes32)",
      generate: "QR ማረጋገጫ ፍጠር",
      privacy: "የግላዊነት ቅድመ እይታ",
      hiddenId: "የተማሪ መለያ፦ ተደብቋል",
      hiddenSecret: "ሚስጥር፦ ተደብቋል",
      hiddenInfoTitle: "የተደበቀ መረጃ",
      sharedInfoTitle: "የሚጋራ የማረጋገጫ መረጃ",
      publicData: "ይፋዊ የማረጋገጫ መረጃ",
      verifierTitle: "የብቁነት ማረጋገጫ",
      verifierInfo: "QR ይቃኙ ወይም JSON ይለጥፉ።",
      paste: "Proof JSON ይለጥፉ",
      scan: "QR ይቃኙ",
      uploadQr: "የQR ምስል ጫን",
      scanFileError: "ከዚህ ምስል QR ኮድ ማንበብ አልተቻለም።",
      stopScan: "ስካነሩን አቁም",
      simulate: "የአካባቢ Blockchain ሙከራ",
      verify: "ማረጋገጫ",
      valid: "ማረጋገጫው ትክክል ነው።",
      invalid: "የተሳሳተ ማረጋገጫ ወይም የቆየ Merkle Root።",
      alreadyUsed: "ይህ ማረጋገጫ ለዚህ ዝግጅት አስቀድሞ ተጠቅሟል።",
      localOff: "ማረጋገጫው ትክክል ነው። የአካባቢ ሙከራው ጠፍቷል።",
      language: "ቋንቋ",
      emptyFields: "እባክዎ አስፈላጊ መረጃዎችን ያስገቡ።",
      copySecret:  "ቅዳ",
      rootVersion: "የRoot ስሪት",
      noCredential: "QR ለማየት ማረጋገጫ ይፍጠሩ።",
      rotateInfo: "Root ማደስ የተማሪዎችን ሚስጥር ይቀይራል።",
      duplicate: "ይህ ተማሪ አስቀድሞ ተመዝግቧል።",
    },
  }[language];
  async function copyText(value, buttonId) {
  try {
    await navigator.clipboard.writeText(value);

    setCopiedButton(buttonId);

    setTimeout(() => {
      setCopiedButton((current) =>
        current === buttonId ? "" : current
      );
    }, 2000);
  } catch {
    console.log("Copy failed");
  }
}

  function makeLeaf(id, secret) {
    return ethers.solidityPackedKeccak256(["string", "bytes32"], [id, secret]);
  }

  const tree = useMemo(() => {
    const leaves = students.map((student) => student.leaf);

    return new MerkleTree(leaves, keccak256, {
      sortPairs: true,
    });
  }, [students]);

  const root = tree.getHexRoot();
  //This automatically saves the registered students whenever you add, remove, or update a student.
  useEffect(() => {
  localStorage.setItem("astuStudents", JSON.stringify(students));
}, [students]);

  function addStudent(e) {
    e.preventDefault();

    const id = issuerId.trim().toUpperCase();

    if (!id) return;

    if (students.some((student) => student.id === id)) {
  setDuplicateMessage(text.duplicate);
  return;
 }
    setDuplicateMessage("");
    const secret = ethers.hexlify(ethers.randomBytes(32));
    const leaf = makeLeaf(id, secret);

    setStudents([...students, { id, secret, leaf }]);
    setIssuedCredential({ id, secret });
    setRotatedCredentials([]);
    setIssuerId("");
    setResult(null);
  }

  function removeStudent(id) {
    setStudents(students.filter((student) => student.id !== id));
    setIssuedCredential(null);
    setRotatedCredentials([]);
    setCredential(null);
    setResult(null);
  }
  function generateProof(e) {
  e.preventDefault();

  const id = studentId.trim().toUpperCase();

  // Find the registered student
  const student = students.find((item) => item.id === id);

  if (!student) {
    alert("Student not found. Please check your Student ID.");
    return;
  }

  // Create the student's Merkle leaf
  const leaf = makeLeaf(student.id, student.secret);

  // Generate the Merkle proof
  const proof = tree.getHexProof(leaf);

  // Check the proof
  const valid = MerkleTree.verify(
    proof,
    leaf,
    root,
    keccak256,
    { sortPairs: true }
  );

  if (!valid) {
    alert("Could not generate a valid proof. Please check the Merkle Root.");
    return;
  }

  // Create the QR credential
  const newCredential = {
    leaf,
    root,
    eventId,
    proof,
  };

  setCredential(newCredential);
  setStudentSecret(student.secret);
}
  async function rotateRoot() {
  if (students.length === 0) return;

  if (!walletAddress) {
    setWalletError("Please connect your MetaMask wallet first.");
    return;
  }

  try {
    setWalletError("");

    // Connect to the deployed Sepolia contract
    const { contract } = await connectWallet();

    // Generate new secrets for all registered students
    const newStudents = students.map((student) => {
      const secret = ethers.hexlify(ethers.randomBytes(32));

      return {
        id: student.id,
        secret,
        leaf: makeLeaf(student.id, secret),
      };
    });

    // Build a new Merkle tree
    const newTree = new MerkleTree(
      newStudents.map((student) => student.leaf),
      keccak256,
      {
        sortPairs: true,
      }
    );

    const newRoot = newTree.getHexRoot();

    // Update the Merkle root on the blockchain
    const transaction = await contract.updateMerkleRoot(newRoot);

    // Wait until the blockchain confirms the transaction
    await transaction.wait();

    // Update the application only after confirmation
    setStudents(newStudents);
    setRotatedCredentials(newStudents);
    setRootVersion((version) => version + 1);

    setIssuedCredential(null);
    setCredential(null);
    setStudentSecret("");
    setProofText("");
    setUsedNullifiers([]);
    setResult(null);

  } catch (error) {
    setWalletError(
      error.shortMessage || error.message || "Root update failed."
    );
  }
}


  async function handleQrImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const scanner = new Html5Qrcode("qr-file-reader");
    fileScannerRef.current = scanner;

    try {
      const decodedText = await scanner.scanFile(file, false);
      setProofText(decodedText);
      setResult(null);
    } catch {
      setResult({ type: "error", message: text.scanFileError });
    } finally {
      await scanner.clear().catch(() => {});
      fileScannerRef.current = null;
      e.target.value = "";
    }
  }

async function verifyProof() {
  try {
    const data = JSON.parse(proofText);

    // LOCAL SIMULATION
    if (simulateChain) {
      const valid =
        typeof data.root === "string" &&
        data.root.toLowerCase() === root.toLowerCase() &&
        ethers.isHexString(data.leaf, 32) &&
        ethers.isHexString(data.eventId, 32) &&
        Array.isArray(data.proof) &&
        MerkleTree.verify(
          data.proof,
          data.leaf,
          data.root,
          keccak256,
          { sortPairs: true }
        );

      if (!valid) {
        setResult({ type: "error", message: text.invalid });
        return;
      }

      const nullifier = ethers.solidityPackedKeccak256(
        ["bytes32", "bytes32"],
        [data.leaf, data.eventId]
      );

      if (usedNullifiers.includes(nullifier)) {
        setResult({ type: "error", message: text.alreadyUsed });
        return;
      }

      setUsedNullifiers([...usedNullifiers, nullifier]);
      setResult({ type: "success", message: text.valid });
      return;
    }

    // REAL BLOCKCHAIN VERIFICATION
    if (!walletAddress) {
      setResult({
        type: "error",
        message: "Please connect MetaMask first."
      });
      return;
    }

    const { contract } = await connectWallet();

    // Check the proof against the blockchain Merkle Root
    const [valid, used] = await contract.checkProofView(
      data.eventId,
      data.leaf,
      data.proof
    );

    if (!valid) {
      setResult({ type: "error", message: text.invalid });
      return;
    }

    if (used) {
      setResult({ type: "error", message: text.alreadyUsed });
      return;
    }

    // Record successful verification on Sepolia
    const transaction = await contract.verifyEligibility(
      data.eventId,
      data.leaf,
      data.proof
    );

    await transaction.wait();

    setResult({
      type: "success",
      message: "Student successfully verified on Sepolia blockchain!"
    });

  } catch (error) {
    setResult({
      type: "error",
      message: error.shortMessage || error.message || text.invalid
    });
  }
}

  useEffect(() => {
    if (!scanActive) return;

    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 10, qrbox: 250 },
      false,
    );

    scanner.render(
      (decodedText) => {
        setProofText(decodedText);
        setScanActive(false);
      },
      () => {},
    );

    return () => {
      scanner.clear().catch(() => {});
    };
  }, [scanActive]);

  const tabs = [
    { id: "issuer", label: text.issuer },
    { id: "student", label: text.student },
    { id: "verifier", label: text.verifier },
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          PrivPass
          <span>Privacy Verification System</span>
        </div>

        <nav className="nav">
          {tabs.map((item) => (
            <button
              key={item.id}
              className={tab === item.id ? "active" : ""}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="main">
        <header className="topbar">
  <div>
    <h1>{text.title}</h1>
    <p className="muted">{text.subtitle}</p>
  </div>

  <div className="status-pill">
    <span className="status-dot"></span>
    {walletAddress
  ? "Sepolia Connected"
  : simulateChain
    ? "Local Simulation"
    : "Connect MetaMask to Sepolia"}
  </div>

  <button onClick={handleConnectWallet}>
    {walletAddress
      ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
      : "Connect Wallet"}
  </button>

  {walletError && <p className="error">{walletError}</p>}

  <div className="language">
    <button
      className={language === "en" ? "active" : ""}
      onClick={() => setLanguage("en")}
    >
      English
    </button>

    <button
      className={language === "am" ? "active" : ""}
      onClick={() => setLanguage("am")}
    >
      አማርኛ
    </button>
  </div>
</header>

        <div className="content">
          {tab === "issuer" && (
            <>
              <div className="page-title">
                <h2>{text.issuerTitle}</h2>
                <p>{text.issuerInfo}</p>
              </div>

              <div className="grid">
                <section className="card">
                  <h3>{text.addStudent}</h3>

                  <form onSubmit={addStudent}>
                    <div className="form-group">
                      <label>{text.studentId}</label>
                      {!simulateChain && !walletAddress && (
  <p className="error">
    Local Simulation is off. Connect MetaMask and switch to Sepolia
    to verify credentials on the blockchain.
  </p>
)}
                      <input
                        value={issuerId}
                        onChange={(e) => setIssuerId(e.target.value)}
                        placeholder="ASTU/1234/16"
                        required
                      />
                    </div>

                    <button className="btn" type="submit">
                      {text.addStudent}
                    </button>
                  </form>
                  {duplicateMessage && (
  <div className="status error">
    {duplicateMessage}
  </div>
)}

                  {issuedCredential && (
                    <div className="status success">
                      <strong>{text.issued}</strong>
                      <p>{issuedCredential.id}</p>
                      <p>{text.saveSecret}</p>
                      <p>{issuedCredential.secret}</p>

                      <button
                        className="btn secondary"
                        onClick={() =>
                          copyText(issuedCredential.secret, "issued")
                        }
                      >
                        {copiedButton === "issued" ? text.copied : text.copySecret}
                      </button>
                    </div>
                  )}
                </section>

                <section className="card">
                  <h3>{text.currentRoot}</h3>

                  <div className="preview">
                    <p>{root || "No Merkle root yet"}</p>
                  </div>

                  <p className="muted">
                    {text.rootVersion}: {rootVersion}
                  </p>

                  <button
                    className="btn"
                    onClick={rotateRoot}
                    disabled={students.length === 0}
                  >
                    {text.rotate}
                  </button>

                  <p className="muted">{text.rotateInfo}</p>
                </section>
              </div>

              {rotatedCredentials.length > 0 && (
                <section className="card">
                  <h3>{text.newCredentials}</h3>
                  <p className="muted">{text.shareNewSecret}</p>

                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>{text.studentId}</th>
                          <th>{text.secret}</th>
                          <th>{text.copySecret}</th>
                        </tr>
                      </thead>

                      <tbody>
                        {rotatedCredentials.map((student) => (
                          <tr key={student.id}>
                            <td>{student.id}</td>
                            <td>{student.secret.slice(0, 14)}...</td>
                            <td>
                              <button
                                className="btn secondary"
                                onClick={() =>
                                  copyText(student.secret, `rotated-${student.id}`)
                                }
                              >
                                {copiedButton === `rotated-${student.id}` ? text.copied : text.copySecret}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              <section className="card">
                <h3>
                  {text.students} ({students.length})
                </h3>

                {students.length === 0 ? (
                  <p className="muted">{text.noStudents}</p>
                ) : (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>{text.studentId}</th>
                          <th>{text.remove}</th>
                        </tr>
                      </thead>

                      <tbody>
                        {students.map((student) => (
                          <tr key={student.id}>
                            <td>{student.id}</td>
                            <td>
                              <button
                                className="btn danger"
                                onClick={() => removeStudent(student.id)}
                              >
                                {text.remove}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}

          {tab === "student" && (
            <>
              <div className="page-title">
                <h2>{text.studentTitle}</h2>
                <p>{text.studentInfo}</p>
              </div>

              <div className="grid">
                <section className="card">
                  <h3>{text.generate}</h3>

                  <form onSubmit={generateProof}>
                    <div className="form-group">
                      <label>{text.studentId}</label>
                      <input
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        placeholder="ASTU/1234/16"
                        required
                      />
                    </div>



                    <div className="form-group">
                      <label>{text.event}</label>
                      <select
                        value={selectedEvent}
                        onChange={(e) => setSelectedEvent(e.target.value)}
                      >
                        <option value="CSEC_HACKATHON_2026">CSEC_HACKATHON_2026</option>
                        <option value="ASTU_DORM_VOTE">ASTU_DORM_VOTE</option>
                        <option value="CAMPUS_CAFE_DISCOUNT">CAMPUS_CAFE_DISCOUNT</option>
                      </select>

                      <p className="event-hash">Event Hash: {eventId}</p>
                    </div>

                    <button className="btn" type="submit">
                      {text.generate}
                    </button>
                  </form>
                </section>

                <section className="card privacy-card" ref={qrRef}>
  <h3>{text.privacy}</h3>

  <div className="privacy-section hidden-section">
    <h4>🔒 {text.hiddenInfoTitle}</h4>

    <div className="privacy-item">
      <span className="privacy-icon">🔴</span>
      <span>{text.hiddenId}</span>
    </div>

    <div className="privacy-item">
      <span className="privacy-icon">🔴</span>
      <span>{text.hiddenSecret}</span>
    </div>
  </div>

  <div className="privacy-section shared-section">
    <h4>✓ {text.sharedInfoTitle}</h4>

    {credential ? (
      <>
        <div className="privacy-item">
          <span className="privacy-icon">🟢</span>
          <span>Leaf: {credential.leaf}</span>
        </div>

        <div className="privacy-item">
          <span className="privacy-icon">🟢</span>
          <span>Root: {credential.root}</span>
        </div>

        <div className="privacy-item">
          <span className="privacy-icon">🟢</span>
          <span>Event ID: {credential.eventId}</span>
        </div>

        <div className="privacy-item">
          <span className="privacy-icon">🟢</span>
          <span>Merkle Proof: {credential.proof.length} hashes</span>
        </div>
      </>
    ) : (
      <p className="muted">{text.noCredential}</p>
    )}
  </div>

  {credential ? (
    <>
      <div className="qr-box">
        <QRCodeSVG
          value={JSON.stringify(credential)}
          size={190}
        />
      </div>

      <button
        className="btn secondary"
        onClick={() => copyText(JSON.stringify(credential), "proof")}
      >
        {copiedButton === "proof" ? text.copied : text.copySecret}
      </button>
    </>
  ) : null}
</section>
              </div>
            </>
          )}

          {tab === "verifier" && (
            <>
              <div className="page-title">
                <h2>{text.verifierTitle}</h2>
                <p>{text.verifierInfo}</p>
              </div>

              <section className="card">
                <h3>{text.simulate}</h3>

                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={simulateChain}
                    onChange={(e) => setSimulateChain(e.target.checked)}
                  />
                  {text.simulate}
                </label>

                <div className="actions">
                  <button
                    className="btn secondary"
                    onClick={() => setScanActive(!scanActive)}
                  >
                    {scanActive ? text.stopScan : text.scan}
                  </button>

                  <label className="btn secondary">
                    {text.uploadQr}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleQrImageUpload}
                      style={{ display: "none" }}
                    />
                  </label>
                </div>

                {scanActive && <div id="qr-reader" className="scanner"></div>}
                <div
  id="qr-file-reader"
  style={{
    position: "fixed",
    left: "-10000px",
    top: "0",
    width: "400px",
    height: "400px",
  }}
></div>

                <div className="form-group">
                  <label>{text.paste}</label>
                  <textarea
                    value={proofText}
                    onChange={(e) => setProofText(e.target.value)}
                    placeholder='{"leaf":"0x...","root":"0x...","eventId":"0x...","proof":[]}'
                  />
                </div>

                <button className="btn" onClick={verifyProof}>
                  {text.verify}
                </button>

                {result && (
                  <div className={`status ${result.type}`}>
                    {result.message}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
