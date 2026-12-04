"use client";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

/* data is the current printer information */
/* onChange is the function used when an input changes */
function MaterialTab({ data, onChange }) {
  return (
    <section>
      <h2>MATERIAL INFORMATION</h2>
      <Label>
        Material Type
        <div className="option-buttons">
          {["PLA", "PETG", "ABS", "TPU", "Resin"].map((material) => (
            <Button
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
            </Button>
          ))}
        </div>
      </Label>
      <Label>
         <span>
          Cost per kg <span className="unit-label">$/kg</span>
        </span>
        <Input
          type="number"
          name="cost_per_gram_or_ml"
          value={data.cost_per_gram_or_ml}
          onChange={onChange}
        />
      </Label>
      <Label>
        <span>
          Estimated Weight <span className="unit-label">Grams</span>
        </span>
        <Input
          type="number"
          name="estimated_weight_grams"
          value={data.estimated_weight_grams}
          onChange={onChange}
        />
      </Label>
    </section>
  );
}

export default MaterialTab;