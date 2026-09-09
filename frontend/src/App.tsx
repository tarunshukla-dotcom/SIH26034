import { useEffect, useRef, useState } from "react";
import "./App.css";

type Result = {
  rule_id: string;
  status: string;
  message: string;
};

type OCRBox = {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

function App() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const [image, setImage] = useState<string | null>(null);
  const [selectedCheck, setSelectedCheck] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [ocrBoxes, setOcrBoxes] = useState<OCRBox[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [productInfo, setProductInfo] = useState<{
    product: string | null;
    brand: string | null;
    net_quantity: string | null;
    country_of_origin: string | null;
  } | null>(null);
  ;

  const [overallResult, setOverallResult] = useState<{
    status: string;
    score: number;
  } | null>(null);
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    if (!overallResult) {
      setAnimatedScore(0);
      return;
    }

    const target = overallResult.score;
    let current = 0;

    const timer = setInterval(() => {
      if (current >= target) {
        clearInterval(timer);
        setAnimatedScore(target);
        return;
      }

      current += 1;
      setAnimatedScore(current);
    }, 20);

    return () => clearInterval(timer);
  }, [overallResult]);

  const [results, setResults] = useState<
    { name: string; icon: string; result: Result }[]
  >([]);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setSelectedFile(file);
    setOverallResult(null);
    setResults([]);
    setOcrBoxes([]);

    const imageUrl = URL.createObjectURL(file);
    setImage(imageUrl);
  };

  const handleScan = async () => {
    if (!selectedFile) return;

    setIsScanning(true);

    try {
      const formData = new FormData();
      formData.append("image", selectedFile);

      const response = await fetch(
        "http://127.0.0.1:8000/api/scan",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();
      const geminiText =
        typeof data.gemini_result === "string"
          ? data.gemini_result
          : "";

      let geminiData: any = {};

      try {
        const cleaned = geminiText
          .replace(/```json/gi, "")
          .replace(/```/g, "")
          .trim();

        geminiData = JSON.parse(cleaned);
      } catch {
        geminiData = {};
      }

      const getGeminiField = (field: string) => {
        // Try JSON result first
        if (geminiData[field] !== undefined && geminiData[field] !== null) {
          const value = String(geminiData[field]).trim();

          if (value && value.toLowerCase() !== "null") {
            return value;
          }
        }

        // Fallback for Markdown response
        const regex = new RegExp(
          `(?:^|\\n)-\\s*\\*\\*${field}:\\*\\*\\s*(.*)`,
          "i"
        );

        const match = geminiText.match(regex);

        if (!match) return null;

        const value = match[1]
          .replace(/\*.*$/, "")
          .trim();

        if (!value || value.toLowerCase().startsWith("null")) {
          return null;
        }

        return value;
      };

      setProductInfo({
        product: getGeminiField("product"),
        brand: getGeminiField("brand"),
        net_quantity: getGeminiField("net_quantity"),
        country_of_origin: getGeminiField("country_of_origin"),
      });


      setOcrBoxes(data.ocr_boxes || []);

      setOverallResult(data.overall_result);

      setResults([
        {
          name: "MRP Declaration",
          icon: "₹",
          result: data.mrp_result,
        },
        {
          name: "Manufacturer",
          icon: "🏭",
          result: data.manufacturer_result,
        },
        {
          name: "Net Quantity",
          icon: "⚖️",
          result: data.net_quantity_result,
        },
        {
          name: "Tax Declaration",
          icon: "🧾",
          result: data.tax_declaration_result,
        },
        {
          name: "Manufacturing / Packing Date",
          icon: "📅",
          result: data.manufacturing_date_result,
        },
        {
          name: "Consumer Care",
          icon: "☎️",
          result: data.consumer_care_result,
        },
        {
          name: "Country of Origin",
          icon: "🌍",
          result: data.country_of_origin_result,
        },
        {
          name: "Other Declarations",
          icon: "📋",
          result: data.other_declarations_result,
        },
      ]);

      setOcrBoxes(data.ocr_boxes || []);

    } catch (error) {
      setProductInfo({
        product: null,
        brand: null,
        net_quantity: null,
        country_of_origin: null,
      });
      console.error("Scan failed:", error);

    } finally {
      setIsScanning(false);
    }
  };

  const getStatusClass = (status: string) => {
    return status?.toLowerCase() || "review";
  };

  const getStatusIcon = (status: string) => {
    if (status === "PASS") return "✓";
    if (status === "FAIL") return "!";
    return "?";
  };

  const passCount = results.filter(
    (item) => item.result?.status === "PASS"
  ).length;

  const failCount = results.filter(
    (item) => item.result?.status === "FAIL"
  ).length;

  const reviewCount = results.filter(
    (item) => item.result?.status === "REVIEW"
  ).length;

  return (
    <div className="app">

      {/* NAVBAR */}

      <nav className="navbar">
        <div className="brand">
          <div className="brand-icon">✓</div>
          <div>
            <strong>LegalMetrix</strong>
            <span>Compliance AI</span>
          </div>
        </div>
        <div className="contextweave-title">
          <span className="contextweave-brain">🧠</span>
          <span>ContextWeave</span>
        </div>

        <div className="nav-badge">
          ● AI Scanner Online
        </div>
      </nav>


      {/* HERO */}

      <main className="main-container">

        {!image && (
          <section className="hero">
            {/* MISSION / QUOTE */}
            <div className="mission-section">

              <div className="mission-copy">
                <div className="quote-mark">“</div>

                <h2>
                  Transparent Labels.
                  <span>A Fairer Tomorrow.</span>
                </h2>

                <p>
                  AI-powered label analysis for a fairer and more informed India.
                </p>
                <div className="mission-trust">
                  <span>✓ Accurate Analysis</span>
                  <span>✓ Regulatory Compliance</span>
                  <span>✓ Consumer Trust</span>
                </div>
              </div>

              <div className="mission-features">

                <div className="mission-feature">
                  <div className="mission-icon">🛡️</div>
                  <div>
                    <strong>Consumer Protection</strong>
                    <small>Verify mandatory declarations</small>
                  </div>
                </div>

                <div className="mission-feature">
                  <div className="mission-icon">📋</div>
                  <div>
                    <strong>Regulatory Compliance</strong>
                    <small>Align with Legal Metrology rules</small>
                  </div>
                </div>

                <div className="mission-feature">
                  <div className="mission-icon">✓</div>
                  <div>
                    <strong>Trust & Transparency</strong>
                    <small>Build a safer marketplace</small>
                  </div>
                </div>

              </div>

            </div>

            <div className="hero-badge">
              ✨ AI-POWERED COMPLIANCE
            </div>

            <h1>
              Check product labels.
              <br />
              <span>Instantly.</span>
            </h1>

            <p className="hero-subtitle">
              Scan packaged commodities and analyze their
              Legal Metrology declarations using AI-powered
              image and text recognition.
            </p>

            <div className="upload-card">

              <div className="upload-icon">
                ↑
              </div>

              <h2>Upload a product image</h2>

              <p>
                JPG, PNG or WEBP · Best results with clear label images
              </p>

              <div className="upload-actions">

                <button
                  className="primary-button"
                  onClick={handleUploadClick}
                >
                  📁 Choose Image
                </button>

                <button
                  className="secondary-button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  📷 Camera
                </button>

              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleImageChange}
                hidden
              />

            </div>


            <div className="feature-row">

              <div className="feature-card">
                <span>🔍</span>
                <strong>OCR Detection</strong>
                <small>Extract label information</small>
              </div>

              <div className="feature-card">
                <span>🤖</span>
                <strong>AI Analysis</strong>
                <small>Identify declarations</small>
              </div>

              <div className="feature-card">
                <span>🛡️</span>
                <strong>Compliance Check</strong>
                <small>Review detected issues</small>
              </div>

            </div>
            <div className="how-it-works">
              <div className="how-header">
                <span>HOW IT WORKS</span>
                <h2>How LegalMetrix <em>works.</em></h2>
                <p>
                  From a product image to an intelligent compliance report —
                  here's how our system analyzes packaged commodities.
                </p>
              </div>

              <div className="how-steps">

                <div className="how-step">
                  <div className="step-number">01</div>
                  <div className="step-content">
                    <h3>Scan the Product</h3>
                    <p>
                      Upload or capture a clear image of the packaged product label.
                    </p>
                  </div>
                </div>

                <div className="how-step">
                  <div className="step-number">02</div>
                  <div className="step-content">
                    <h3>Extract Label Data</h3>
                    <p>
                      OCR detects text, prices, dates, quantities and their locations
                      on the label.
                    </p>
                  </div>
                </div>

                <div className="how-step">
                  <div className="step-number">03</div>
                  <div className="step-content">
                    <h3>AI Understands the Label</h3>
                    <p>
                      AI analyzes the product image and extracted text to identify
                      important declarations.
                    </p>
                  </div>
                </div>

                <div className="how-step">
                  <div className="step-number">04</div>
                  <div className="step-content">
                    <h3>Compliance Check</h3>
                    <p>
                      Each declaration is evaluated and classified as PASS, FAIL or
                      REVIEW.
                    </p>
                  </div>
                </div>

                <div className="how-step">
                  <div className="step-number">05</div>
                  <div className="step-content">
                    <h3>Get Your Compliance Report</h3>
                    <p>
                      View your compliance score, detected issues, OCR evidence and
                      generate a report.
                    </p>
                  </div>
                </div>

              </div>
            </div>

          </section>
        )}


        {/* IMAGE PREVIEW */}

        {image && !overallResult && !isScanning && (
          <section className="preview-section">

            <div className="section-heading">
              <div>
                <span className="eyebrow">STEP 01</span>
                <h2>Review your product</h2>
                <p>
                  Make sure the label is clearly visible before scanning.
                </p>
              </div>
            </div>

            <div className="preview-layout">

              <div className="product-preview">

                <img
                  src={image}
                  alt="Selected product"
                  ref={imageRef}
                />

              </div>

              <div className="preview-info">

                <div className="info-card">
                  <span>FILE</span>
                  <strong>{selectedFile?.name}</strong>
                </div>

                <div className="info-card">
                  <span>FORMAT</span>
                  <strong>{selectedFile?.type}</strong>
                </div>

                <div className="scan-ready">
                  <div className="ready-dot"></div>
                  Image ready for analysis
                </div>

                <button
                  className="scan-button"
                  onClick={handleScan}
                >
                  🔍 Analyze Product
                  <span>→</span>
                </button>

                <button
                  className="back-button"
                  onClick={() => {
                    setImage(null);
                    setSelectedFile(null);
                  }}
                >
                  Choose another image
                </button>

              </div>

            </div>

          </section>
        )}


        {/* SCANNING */}

        {isScanning && (
          <section className="scanning-screen">

            <div className="scanner-animation">
              <div className="scan-preview">
                <img
                  src={image || ""}
                  alt="Scanning product"
                />
                <div className="scan-line"></div>
                <div className="scan-corner top-left"></div>
                <div className="scan-corner top-right"></div>
                <div className="scan-corner bottom-left"></div>
                <div className="scan-corner bottom-right"></div>
              </div>
            </div>

            <div className="scanning-text">
              <span className="eyebrow">AI ANALYSIS IN PROGRESS</span>

              <h2>
                Analyzing package...
              </h2>

              <p>
                Our AI is reading the product label and checking
                compliance declarations.
              </p>
            </div>

            <div className="progress-steps">

              <div className="active">
                <span>✓</span>
                Image processing
              </div>

              <div className="active">
                <span>✓</span>
                OCR text detection
              </div>

              <div className="processing">
                <span>●</span>
                AI compliance analysis
              </div>

              <div>
                <span>○</span>
                Generate results
              </div>

            </div>

          </section>
        )}


        {/* RESULTS */}

        {overallResult && !isScanning && (
          <section className="results-section">

            <div className="results-header">

              <div>
                <span className="eyebrow">ANALYSIS COMPLETE</span>

                <h1>
                  Compliance Report
                </h1>

                <p>
                  AI analysis of your packaged product label.
                </p>
              </div>

              <button
                className="new-scan-button"
                onClick={() => {
                  setImage(null);
                  setSelectedFile(null);
                  setOverallResult(null);
                  setResults([]);
                  setOcrBoxes([]);
                }}
              >
                + New Scan
              </button>
              <button
                className="report-button"
                onClick={() => window.print()}
              >
                📄 Download Report
              </button>

            </div>


            {/* SCORE */}

            <div className="product-info-card">

              <div className="product-info-icon">
                🧃
              </div>

              <div className="product-info-main">
                <span className="eyebrow">AI DETECTED PRODUCT</span>

                <h2>
                  {productInfo?.product || "Packaged Product"}
                </h2>

                <p>
                  {productInfo?.brand || "Brand not determined"}
                </p>
              </div>

              <div className="product-info-details">

                <div>
                  <span>NET QUANTITY</span>
                  <strong>
                    {productInfo?.net_quantity || "—"}
                  </strong>
                </div>

                <div>
                  <span>ORIGIN</span>
                  <strong>
                    {productInfo?.country_of_origin || "—"}
                  </strong>
                </div>

              </div>

            </div>
            <div className="dashboard-grid">

              <div className="score-card">

                <div
                  className={`score-circle ${getStatusClass(
                    overallResult.status
                  )}`}
                >
                  <div>
                    <strong>{animatedScore}</strong>
                    <span>%</span>
                  </div>
                </div>

                <div className="score-info">
                  <span className="eyebrow">
                    OVERALL COMPLIANCE
                  </span>

                  <h2>
                    {overallResult.status === "PASS"
                      ? "Looking good"
                      : overallResult.status === "FAIL"
                        ? "Attention required"
                        : "Needs review"}
                  </h2>

                  <p>
                    {overallResult.status === "REVIEW"
                      ? "Some declarations could not be confidently determined from the image."
                      : "Based on the declarations detected from the product image."}
                  </p>
                </div>

              </div>


              {/* STATISTICS */}

              <div className="stats-grid">

                <div className="stat-card pass-stat">
                  <span>✓</span>
                  <strong>{passCount}</strong>
                  <small>Passed</small>
                </div>

                <div className="stat-card fail-stat">
                  <span>!</span>
                  <strong>{failCount}</strong>
                  <small>Failed</small>
                </div>

                <div className="stat-card review-stat">
                  <span>?</span>
                  <strong>{reviewCount}</strong>
                  <small>Review</small>
                </div>

              </div>

            </div>


            {/* PRODUCT + CHECKS */}

            <div className="results-content">

              <div className="result-image-card">

                <div className="card-title">
                  <div>
                    <span className="eyebrow">
                      SCANNED PRODUCT
                    </span>

                    <h3>Label Analysis</h3>
                  </div>

                  <span className="ocr-badge">
                    {ocrBoxes.length} regions detected
                  </span>
                </div>

                <div className="result-image">

                  <div className="ocr-image-wrapper">
                    <img
                      src={image || ""}
                      alt="Scanned product"
                      ref={imageRef}
                    />

                    {ocrBoxes.map((box, index) => {
                      const isSelected =
                        (selectedCheck === "MRP Declaration" &&
                          /mrp|maximum|price|rs\.?|₹/i.test(box.text)) ||
                        (selectedCheck === "Manufacturer" &&
                          /manufacturer|manufactured|address|packer|packed/i.test(box.text));

                      return (
                        <div
                          key={index}
                          className={`ocr-box ${selectedCheck
                            ? isSelected
                              ? "ocr-box-active"
                              : "ocr-box-dim"
                            : ""
                            }`}
                          style={{
                            left: `${(box.x / 3 / (imageRef.current?.naturalWidth || 1)) * 100}%`,
                            top: `${(box.y / 3 / (imageRef.current?.naturalHeight || 1)) * 100}%`,
                            width: `${(box.width / 3 / (imageRef.current?.naturalWidth || 1)) * 100}%`,
                            height: `${(box.height / 3 / (imageRef.current?.naturalHeight || 1)) * 100}%`,
                          }}
                          title={box.text}
                        />
                      );
                    })}
                  </div>

                </div>

                <div className="legend">

                  <span>
                    <i className="green-dot"></i>
                    Pass
                  </span>

                  <span>
                    <i className="yellow-dot"></i>
                    Review
                  </span>

                  <span>
                    <i className="red-dot"></i>
                    Fail
                  </span>

                </div>

              </div>


              {/* CHECK LIST */}

              <div className="checks-panel">

                <div className="card-title">
                  <div>
                    <span className="eyebrow">
                      COMPLIANCE ENGINE
                    </span>

                    <h3>Declaration Checks</h3>
                  </div>
                </div>

                <div className="checks-list">

                  {results.map((item, index) => (

                    <div
                      className={`result-check ${selectedCheck === item.name ? "selected-check" : ""
                        }`}
                      key={index}
                      onClick={() =>
                        setSelectedCheck(
                          selectedCheck === item.name ? null : item.name
                        )
                      }
                    >

                      <div className="check-icon">
                        {item.icon}
                      </div>

                      <div className="check-content">
                        <strong>{item.name}</strong>
                        <p>{item.result?.message}</p>
                      </div>

                      <div
                        className={`result-status ${getStatusClass(
                          item.result?.status
                        )}`}
                      >
                        <span>
                          {getStatusIcon(item.result?.status)}
                        </span>

                        {item.result?.status}
                      </div>

                    </div>

                  ))}

                </div>

              </div>

            </div>

          </section>
        )}

      </main>


      <footer className="site-footer">

        <div className="footer-main">

          {/* BRAND */}
          <div className="footer-brand">
            <div className="footer-logo">✓</div>

            <div>
              <strong>LegalMetrix</strong>
              <span>Compliance AI</span>
            </div>

            <div className="sih-badge">
              ✦ SIH 2026
            </div>
          </div>


          {/* PROJECT */}
          <div className="footer-project">

            <span className="footer-label">
              PROJECT
            </span>

            <h3>LegalMetrix</h3>

            <p>
              AI-powered packaged commodity compliance prototype
              for transparent labels and a fairer India.
            </p>

          </div>


          {/* CONTACT */}
          <div className="footer-contact">

            <span className="footer-label">
              CONTACT
            </span>

            <div className="contact-row">

              <div className="contact-icon">
                ✉
              </div>

              <div>
                <a href="mailto:tarunshuklats49@gmail.com">
                  tarunshuklats49@gmail.com
                </a>

                <span>
                  For queries, collaboration or feedback
                </span>
              </div>

            </div>

          </div>

        </div>


        {/* FOOTER BOTTOM */}

        <div className="footer-bottom">

          <span>
            © 2026 LegalMetrix. All rights reserved.
          </span>

          <span>
            Built for a Safer, More Transparent India. 🇮🇳
          </span>

        </div>

      </footer>

    </div>
  );
}

export default App;