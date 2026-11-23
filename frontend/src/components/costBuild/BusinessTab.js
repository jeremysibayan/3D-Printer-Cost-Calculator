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
        <span>
        Target Profit Margin <span className="unit-label">%</span>
        </span>
        <div className="slider-container">
          <input
            type="range"
            name="target_profit_margin"
            min="0"
            max="100"
            step="1"
            value={data.target_profit_margin}
            onChange={onChange}
          />

          <span className="slider-value">
            {data.target_profit_margin}%
          </span>
        </div>
      </label>
    </section>
  );
}

export default BusinessTab;