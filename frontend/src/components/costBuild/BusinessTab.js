/* data is the current printer information */
/* onChange is the function used when an input changes */
function BusinessTab({ data, onChange }) {
  return (
    <section>
      <h2>Business Details</h2>
      <label>
        Rate of Electricity

        <input
          type="text"

          name="electricity_rate"

          value={data.electricity_rate}

          onChange={onChange}
        />
      </label>
      <label>
        Hours of Labor Required

        <input
          type="number"

          name="labor_hours"

          value={data.labor_hours}

          onChange={onChange}
        />
      </label>
      <label>
        Labor Rate

        <input
          type="number"

          name="labor_rate"

          value={data.labor_rate}

          onChange={onChange}
        />
      </label>
       <label>
        Target Profit Margin

        <input
          type="number"

          name="target_profit_margin"

          value={data.target_profit_margin}

          onChange={onChange}
        />
      </label>
    </section>
  );
}

export default BusinessTab;