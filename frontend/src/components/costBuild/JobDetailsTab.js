/* data is the current printer information */
/* onChange is the function used when an input changes */
function JobDetailsTab({ data, onChange }) {
  return (
    <section>
      <h2>Job Details</h2>
      <label>
        Desired Strength

        <input
          type="text"

          name="desired_strength"

          value={data.desired_strength}

          onChange={onChange}
        />
      </label>
      <label>
        Infill Percentage

        <input
          type="number"

          name="infill_percentage"

          value={data.infill_percentage}

          onChange={onChange}
        />
      </label>
      <label>
        Estimated Print Time

        <input
          type="number"

          name="estimated_print_time_hours"

          value={data.estimated_print_time_hours}

          onChange={onChange}
        />
      </label>
       <label>
        Weight of Supports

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