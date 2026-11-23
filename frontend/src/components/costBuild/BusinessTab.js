/* data is the current printer information */
/* onChange is the function used when an input changes */
function BusinessTab({ data, onChange }) {
  return (
    <section>
      <h2>BUSINESS DETAILS</h2>
      <label>
        <span>
          Rate of Electricity <span className="unit-label">$/kWh</span>
        </span>

        <input
          type="text"

          name="electricity_rate"

          value={data.electricity_rate}

          onChange={onChange}
        />
      </label>
      <label>
         <span>
          Hours of Labor Required <span className="unit-label">hrs</span>
        </span>

        <input
          type="number"

          name="labor_hours"

          value={data.labor_hours}

          onChange={onChange}
        />
      </label>
      <label>
         <span>
          Labor Rate <span className="unit-label">$/hr</span>
        </span>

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