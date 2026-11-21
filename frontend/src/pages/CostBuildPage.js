import React, { useState } from "react";
import "./CostBuildPage.css";

/* Import these tabs from components/costBuild/... */
import PrinterTab from "../components/costBuild/PrinterTab.js";
import MaterialTab from "../components/costBuild/MaterialTab";
import JobDetailsTab from "../components/costBuild/JobDetailsTab";
import BusinessTab from "../components/costBuild/BusinessTab";

function CostBuildPage() {
  /* Determine which tab is currently selected and open */
  const [activeTab, setActiveTab] = useState("printer");
  /* Everything under return will be displayed */
  return (
    <main className="cost-build-page">
      <h1>Build / Calculate Page</h1>

      <section className="cost-build-layout">
        <section className="input-area">
          <div className="side-tabs">
            {/* Establish buttons to change between different tabs */}
            <button
              type="button"
              onClick={() => setActiveTab("printer")}
            >
              Printer
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("material")}
            >
              Material
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("job-details")}
            >
              Job Details
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("business")}
            >
              Business
            </button>
          </div>
          {/* Use the content for the selected tab*/}
          <div className="tab-content">
            {activeTab === "printer" && <PrinterTab />}

            {activeTab === "material" && <MaterialTab />}

            {activeTab === "job-details" && <JobDetailsTab />}

            {activeTab === "business" && <BusinessTab />}
          </div>
        </section>
        {/* Sections for the results of the cost calculation*/}
        <section className="analysis-area">
          <h2>Cost Analysis</h2>

          <div className="analysis-box">
            <h3>Summary</h3>
          </div>

          <div className="analysis-box">
            <h3>Cost Breakdown</h3>
          </div>

          <div className="analysis-box">
            <h3>Recommendation</h3>
          </div>

          <div className="analysis-box">
            <h3>Margin Sensitivity</h3>
          </div>
        </section>
      </section>
    </main>
  );
}

export default CostBuildPage;