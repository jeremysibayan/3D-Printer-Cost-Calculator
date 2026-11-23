/* data is the current printer information */
/* onChange is the function used when an input changes */
function JobDetailsTab({ data, onChange }) {
  const handleStrengthChange = (strength, infill) => {
  onChange({
    target: {
      name: "desired_strength",
      value: strength,
    },
  });

  onChange({
    target: {
      name: "infill_percentage",
      value: infill,
    },
  });
};
  return (
    <section>
      <h2>JOB DETAILS</h2>
      <label>
        Desired Strength

        <div className="strength-options">
          <button
            type="button"
            className={data.desired_strength === "draft" ? "selected" : ""}
            onClick={() => handleStrengthChange("draft", 10)}
          >
            Draft
          </button>

          <button
            type="button"
            className={data.desired_strength === "standard" ? "selected" : ""}
            onClick={() => handleStrengthChange("standard", 20)}
          >
            Standard
          </button>

          <button
            type="button"
            className={data.desired_strength === "strong" ? "selected" : ""}
            onClick={() => handleStrengthChange("strong", 40)}
          >
            Strong
          </button>

          <button
            type="button"
            className={data.desired_strength === "structural" ? "selected" : ""}
            onClick={() => handleStrengthChange("structural", 60)}
          >
            Structural
          </button>
        </div>
      </label>
      <label>
         <span>
          Infill Percentage <span className="unit-label">%</span>
        </span>

        <input
          type="number"

          name="infill_percentage"

          value={data.infill_percentage}

          onChange={onChange}
        />
      </label>
      <label>
         <span>
          Estimated Print Time <span className="unit-label">Hrs</span>
        </span>

        <input
          type="number"

          name="estimated_print_time_hours"

          value={data.estimated_print_time_hours}

          onChange={onChange}
        />
      </label>
       <label>
         <span>
          Weight of Supports <span className="unit-label">Grams</span>
        </span>

        <input
          type="number"

          name="support_material_grams"

          value={data.support_material_grams}

          onChange={onChange}
        />
      </label>
       <label>
        Number of Copies

        <input
          type="number"

          name="copy_quantity"

          value={data.copy_quantity}

          onChange={onChange}
        />
      </label>
    </section>
  );
}

export default JobDetailsTab;