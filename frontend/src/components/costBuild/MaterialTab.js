/* data is the current printer information */
/* onChange is the function used when an input changes */
function MaterialTab({ data, onChange }) {
  return (
    <section>
      <h2>MATERIAL INFORMATION</h2>
      <label>
        Material Type

        <input
          type="text"

          name="material_type"

          value={data.material_type}

          onChange={onChange}
        />
      </label>
      <label>
         <span>
          Cost per Unit <span className="unit-label">$/kg</span>
        </span>

        <input
          type="number"

          name="cost_per_gram_or_ml"

          value={data.cost_per_gram_or_ml}

          onChange={onChange}
        />
      </label>
      <label>
        <span>
          Estimated Weight <span className="unit-label">Grams</span>
        </span>

        <input
          type="number"

          name="estimated_weight_grams"

          value={data.estimated_weight_grams}

          onChange={onChange}
        />
      </label>
    </section>
  );
}

export default MaterialTab;