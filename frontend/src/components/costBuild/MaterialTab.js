/* data is the current printer information */
/* onChange is the function used when an input changes */
function MaterialTab({ data, onChange }) {
  return (
    <section>
      <h2>MATERIAL INFORMATION</h2>
      <label>
        Material Type

        <div className="option-buttons">
          {["PLA", "PETG", "ABS", "TPU", "Resin"].map((material) => (
            <button
              type="button"
              key={material}
              className={data.material_type === material ? "selected" : ""}
              onClick={() =>
                onChange({
                  target: {
                    name: "material_type",
                    value: material,
                  },
                })
              }
            >
              {material}
            </button>
          ))}
        </div>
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