import './Projects.css';

export default function ProjectVisual({ theme, index, type }) {
  return (
    <div className={`project-visual project-visual--${theme}`} aria-hidden="true">
      <div className="project-visual__grid" />
      <div className="project-visual__topbar">
        <span className="project-visual__badge">
          {index} // {type}
        </span>
        <span className="project-visual__dots">
          <i />
          <i />
          <i />
        </span>
      </div>

      {theme === 'fashion' && (
        <div className="project-visual__canvas">
          <div className="pv-fashion-hero">
            <span className="pv-kicker">CIRCULAR FASHION · INR CATALOG</span>
            <div className="pv-display">RENT STYLE IN INDIA</div>
            <div className="pv-bars">
              <span>Date Booking</span>
              <span>Seller Payout</span>
              <span>AI Styling</span>
            </div>
          </div>
          <div className="pv-fashion-cards">
            <div className="pv-mini-card">
              <div className="pv-swatch" />
              <span>Bridal &amp; Festive</span>
            </div>
            <div className="pv-mini-card">
              <div className="pv-swatch pv-swatch--crimson" />
              <span>15% Commission</span>
            </div>
          </div>
        </div>
      )}

      {theme === 'healthcare' && (
        <div className="project-visual__canvas">
          <div className="pv-flow">
            <div className="pv-node pv-node--active">
              <small>01</small>
              <strong>Scheme Discovery</strong>
            </div>
            <div className="pv-connector" />
            <div className="pv-node">
              <small>02</small>
              <strong>OCR Verification</strong>
            </div>
            <div className="pv-connector" />
            <div className="pv-node">
              <small>03</small>
              <strong>Voice &amp; Multilingual</strong>
            </div>
          </div>
          <div className="pv-footer-note">
            HEALTHCONNECT INDIA · CITIZEN ONBOARDING FLOW
          </div>
        </div>
      )}

      {theme === 'surveillance' && (
        <div className="project-visual__canvas">
          <div className="pv-reticle">
            <span className="pv-reticle-corner pv-rc-tl" />
            <span className="pv-reticle-corner pv-rc-tr" />
            <span className="pv-reticle-corner pv-rc-bl" />
            <span className="pv-reticle-corner pv-rc-br" />
            <div className="pv-reticle-inner">
              <span className="pv-kicker">HUMAN-IN-THE-LOOP CONCEPT</span>
              <div className="pv-display">VIGILEYE PIPELINE</div>
              <div className="pv-tags-row">
                <span>YOLOv8</span>
                <span>DeepSORT</span>
                <span>3D-CNN / LSTM</span>
              </div>
            </div>
          </div>
          <div className="pv-footer-note">
            LOITERING · TRESPASSING · UNATTENDED OBJECT · ALERT DISPATCH
          </div>
        </div>
      )}

      {theme === 'academic' && (
        <div className="project-visual__canvas">
          <div className="pv-ledger">
            <div className="pv-ledger-row pv-ledger-row--head">
              <span>APAAR ID MAPPING</span>
              <span>CONSENT</span>
              <span>STATUS</span>
            </div>
            <div className="pv-ledger-row">
              <span>AICTE / UGC Onboarding</span>
              <span>Verified</span>
              <span className="pv-status-ok">Active</span>
            </div>
            <div className="pv-ledger-row">
              <span>Semester &amp; CGPA Records</span>
              <span>Granted</span>
              <span className="pv-status-ok">Synced</span>
            </div>
            <div className="pv-ledger-row">
              <span>Data Mismatch Check</span>
              <span>Review</span>
              <span className="pv-status-flag">Flagged</span>
            </div>
          </div>
          <div className="pv-footer-note">
            INSTITUTIONAL VERIFICATION &amp; STUDENT PORTAL ARCHITECTURE
          </div>
        </div>
      )}
    </div>
  );
}
