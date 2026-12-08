"use client";
import React, { useState } from "react";
import "./CostBuildPage.css";
import { useRouter } from "next/navigation";
import { Button } from "../ui/button";

/* Import this function which sends data to the backend */
import { calculateTotalCost } from "../../api/costCalculatorApi";

/* Import these tabs from components/costBuild/... */
import PrinterTab from "../costBuild/PrinterTab.js";
import MaterialTab from "../costBuild/MaterialTab";
import JobDetailsTab from "../costBuild/JobDetailsTab";
import BusinessTab from "../costBuild/BusinessTab";
import { toast } from "sonner";

function CostBuildPage() {
  /* Determine which tab is currently selected and open */
  const router = useRouter();

  const [loadedBuildName, setLoadedBuildName] = useState("");

  const [activeTab, setActiveTab] = useState("printer");
  /* Stores all values entered into all four tabs */
  const [formData, setFormData] = useState({
    printer: {
      model_name: "",
      power_consumption_watts: "",
      number_of_printers: "",
      overhead_rate: "",
    },

    material: {
      material_type: "",
      cost_per_gram_or_ml: "",
      estimated_weight_grams: "",
    },

    job_details: {
      desired_strength: "",
      infill_percentage: "",
      estimated_print_time_hours: "",
      support_material_grams: "",
      copy_quantity: "",
    },

    business: {
      electricity_rate: "",
      labor_hours: "",
      labor_rate: "",
      target_profit_margin: "50",
    },
  });

  // NEW EFFECT:
  React.useEffect(() => {
    const savedBuildData = sessionStorage.getItem("savedBuildToLoad");

    if (!savedBuildData) {
      return;
    }

    try {
      const savedBuild = JSON.parse(savedBuildData);

      setFormData(savedBuild.configuration);
      setLoadedBuildName(savedBuild.config_name || "");
    } catch (error) {
      console.error("Unable to load saved build:", error);
    }

    sessionStorage.removeItem("savedBuildToLoad");
  }, []);

  /* Stores an error message if the backend request fails */
  const [error, setError] = useState("");

  /* Lets the page know whether the calculation is currently being processed */
  const [isCalculating, setIsCalculating] = useState(false);

  /* Store results the backend gives*/
  const [results, setResults] = useState(null);

  /* Update whether a field is being changed or not */
  const handleFieldChange = (section, event) => {
    const { name, value } = event.target;

    /* The previous form data is preserved. 
       Only the selected section and selected field are changed */
    setFormData((previousData) => ({
      ...previousData,

      [section]: {
        ...previousData[section],
        [name]: value,
      },
    }));
  };

  /* Action when the Calculate Cost button is clicked. */
  const handleCalculate = async () => {
    const requiredParameters = [
      {
        value: formData.printer.model_name,
        name: "Printer Model",
      },
      {
        value: formData.printer.power_consumption_watts,
        name: "Power Consumption",
      },
      {
        value: formData.printer.number_of_printers,
        name: "Number of Printers",
      },
      {
        value: formData.printer.overhead_rate,
        name: "Overhead Rate",
      },
      {
        value: formData.material.material_type,
        name: "Material Type",
      },
      {
        value: formData.material.cost_per_gram_or_ml,
        name: "Material Cost",
      },
      {
        value: formData.material.estimated_weight_grams,
        name: "Estimated Weight",
      },
      {
        value: formData.job_details.desired_strength,
        name: "Desired Strength",
      },
      {
        value: formData.job_details.infill_percentage,
        name: "Infill Percentage",
      },
      {
        value: formData.job_details.estimated_print_time_hours,
        name: "Estimated Print Time",
      },
      {
        value: formData.job_details.support_material_grams,
        name: "Support Material",
      },
      {
        value: formData.job_details.copy_quantity,
        name: "Number of Copies",
      },
      {
        value: formData.business.electricity_rate,
        name: "Electricity Rate",
      },
      {
        value: formData.business.labor_hours,
        name: "Labor Hours",
      },
      {
        value: formData.business.labor_rate,
        name: "Labor Rate",
      },
    ];

    const missingParameter = requiredParameters.find(
      (parameter) =>
        parameter.value === "" ||
        parameter.value === null ||
        parameter.value === undefined
    );

    if (missingParameter) {
      toast.warning(
        `Please enter ${missingParameter.name} before calculating.`
      );
      return;
    }

    setError("");
    setResults(null);
    setIsCalculating(true);

    /* Since backend expects numbers for many fields, convert before sending to backend */
    const requestData = {
      printer: {
        model_name: formData.printer.model_name,
        power_consumption_watts: Number(
          formData.printer.power_consumption_watts
        ),
        number_of_printers: Number(
          formData.printer.number_of_printers
        ),
        overhead_rate: Number(
          formData.printer.overhead_rate
        ),
      },

      material: {
        material_type: formData.material.material_type,
        cost_per_gram_or_ml: Number(
          formData.material.cost_per_gram_or_ml
        ),
        estimated_weight_grams: Number(
          formData.material.estimated_weight_grams
        ),
      },

      job_details: {
        desired_strength: formData.job_details.desired_strength,
        infill_percentage: Number(
          formData.job_details.infill_percentage
        ),
        estimated_print_time_hours: Number(
          formData.job_details.estimated_print_time_hours
        ),
        support_material_grams: Number(
          formData.job_details.support_material_grams
        ),
        copy_quantity: Number(
          formData.job_details.copy_quantity
        ),
      },

      business: {
        electricity_rate: Number(
          formData.business.electricity_rate
        ),
        labor_hours: Number(
          formData.business.labor_hours
        ),
        labor_rate: Number(
          formData.business.labor_rate
        ),
        target_profit_margin: Number(
          formData.business.target_profit_margin
        ),
      },
    };

    try {
      /* Call costCalculatorApi.js which sends requestData to the backend */
      const backendResponse =
        await calculateTotalCost(requestData);

      /* Save the backend response */
      setResults(backendResponse);
    } catch (requestError) {
      /* Check if backend request fails */
      setError(
        requestError.response?.data?.detail ||
          "The cost calculation failed."
      );
    } finally {
      /* This runs whether the request succeeds or fails */
      setIsCalculating(false);
    }
  };

  function handleSaveCurrent() {
      if(!results) {
        setError("Calculate the cost before saving the build.")
        return;
      }

      const currentBuild = {
        config_name: "",
        configuration: formData,
        build_cost: results.summary_breakdown.total_cost,
      };

      sessionStorage.setItem(
        "currentBuildToSave",
        JSON.stringify(currentBuild)
      );

      router.push("/saved-builds");
    }

  /* Cost values used to create the breakdown bars */
  const costItems = results
    ? [
        {
          name: "Material",
          value: Number(results.cost_breakdown.material_cost),
        },
        {
          name: "Electricity",
          value: Number(results.cost_breakdown.electricity_cost),
        },
        {
          name: "Labor",
          value: Number(results.cost_breakdown.labor_cost),
        },
        {
          name: "Overhead",
          value: Number(results.cost_breakdown.overhead_cost),
        },
      ]
    : [];

  const totalCost = Number(
    results?.summary_breakdown.total_cost || 0
  );

  /* Everything under return will be displayed */
  return (
    <main className="cost-build-page">
      {loadedBuildName && (
        <p className="loaded-build-message">
          Loaded saved build: {loadedBuildName}
        </p>
      )}
      <h1>Build / Calculate Page</h1>

      <section className="cost-build-layout">
        <section className="input-area">
          <div className="side-tabs">
            {/* Establish buttons to change between different tabs */}
            <button
              className={activeTab === "printer" ? "active" : ""}
              onClick={() => setActiveTab("printer")}
            >
              Printer
            </button>
            <button
              className={activeTab === "material" ? "active" : ""}
              onClick={() => setActiveTab("material")}
            >
              Material
            </button>
            <button
              className={activeTab === "business" ? "active" : ""}
              onClick={() => setActiveTab("business")}
            >
              Business
            </button>
            <button
              className={activeTab === "job-details" ? "active" : ""}
              onClick={() => setActiveTab("job-details")}
            >
              Job Details
            </button>
          </div>
          {/* Use the content for the selected tab*/}
          <div className="tab-content">

            {/* Give PrinterTab its current data and a way to change it */}
            {activeTab === "printer" && (
              <PrinterTab
                data={formData.printer}
                onChange={(event) =>
                  handleFieldChange("printer", event)
                }
              />
            )}

            {/* Give MaterialTab its current data and a way to change it */}
            {activeTab === "material" && (
              <MaterialTab
                data={formData.material}
                onChange={(event) =>
                  handleFieldChange("material", event)
                }
              />
            )}

            {/* Give JobDetailsTab its current data and a way to change it */}
            {activeTab === "job-details" && (
              <JobDetailsTab
                data={formData.job_details}
                onChange={(event) =>
                  handleFieldChange("job_details", event)
                }
              />
            )}

            {/* Give BusinessTab its current data and a way to change it */}
            {activeTab === "business" && (
              <BusinessTab
                data={formData.business}
                onChange={(event) =>
                  handleFieldChange("business", event)
                }
              />
            )}
          </div>
        </section>
        {/* Sections for the results of the cost calculation*/}
        {/* Sections for the results of the cost calculation */}
        <section className="analysis-area">
          <h2>Cost Analysis</h2>

          <div className="analysis-actions">
          {/* Calculate using all information entered into the tabs */}
            <Button
              type="button"
              variant="orange_button"
              onClick={handleCalculate}
              disabled={isCalculating}
            >
              {isCalculating ? "Calculating..." : "Calculate Cost"}
            </Button>
          
          {/* Save build after the calculation */}
          <Button
            type="button"
            variant="default"
            onClick={handleSaveCurrent}
            disabled={!results}
          >
            Save Current
          </Button>
          </div>

          {/* Summary */}
          <div className="analysis-box summary-box">
            <h3>Summary</h3>

            {/* Only display calculation information if results exist */}
            {results && (
              <>
                <p>
                  Total Cost: ${results.summary_breakdown.total_cost}
                </p>

                <p>
                  Recommended Price: $
                  {results.summary_breakdown.recommended_price}
                </p>
              </>
            )}
          </div>


          {/* Cost Breakdown */}
          <div className="analysis-box breakdown-box">
            <h3>Cost Breakdown</h3>

            {results ? (
              <>
                <div className="cost-breakdown-list">
                  {costItems.map((item) => {
                    /* ADDED: calculates the bar width */
                    const percentage = totalCost
                      ? (item.value / totalCost) * 100
                      : 0;

                    return (
                      <div className="cost-breakdown-row" key={item.name}>
                        <div className="cost-breakdown-label">
                          <span>{item.name}</span>
                          <strong>${item.value.toFixed(2)}</strong>
                        </div>

                        {/* ADDED: background track and colored bar */}
                        <div className="cost-bar">
                          <span
                            className="cost-bar-fill"
                            style={{ width: `${percentage}%` }}
                          ></span>
                        </div>
                      </div>
                    );
                  })}
                </div>

      {/* ADDED: total row at the bottom */}
      <div className="cost-total-row">
        <strong>Total Cost</strong>
        <strong>${totalCost.toFixed(2)}</strong>
      </div>
    </>
  ) : (
    <p>Calculate the cost to see the breakdown.</p>
  )}
</div>

          {/* Recommendation */}
          <div className="analysis-box recommendation-box">
            <h3>Recommendation</h3>

            {results && (
              <>
                <p>
                  Recommended Price: $
                  {results.quote_recommendation.recommended_price}
                </p>

                <p>
                  Profit Margin:{" "}
                  {results.quote_recommendation.profit_margin_percent}%
                </p>
              </>
            )}
          </div>


          {/* Margin Sensitivity */}
          <div className="analysis-box">
            <h3>Margin Sensitivity</h3>

            {results && (
              <>
                <p>
                  10% Margin: $
                  {results.margin_sensitivity.at_10_percent}
                </p>

                <p>
                  20% Margin: $
                  {results.margin_sensitivity.at_20_percent}
                </p>

                <p>
                  30% Margin: $
                  {results.margin_sensitivity.at_30_percent}
                </p>
              </>
            )}
          </div>
        </section>
      </section>
    </main>
  );
}

export default CostBuildPage;
