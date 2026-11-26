import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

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
      <Label>
        Desired Strength

        <div className="strength-options">
          <Button
            type="button"
            className={data.desired_strength === "draft" ? "selected" : ""}
            onClick={() => handleStrengthChange("draft", 10)}
          >
            Draft
          </Button>

          <Button
            type="button"
            className={data.desired_strength === "standard" ? "selected" : ""}
            onClick={() => handleStrengthChange("standard", 20)}
          >
            Standard
          </Button>

          <Button
            type="button"
            className={data.desired_strength === "strong" ? "selected" : ""}
            onClick={() => handleStrengthChange("strong", 40)}
          >
            Strong
          </Button>

          <Button
            type="button"
            className={data.desired_strength === "structural" ? "selected" : ""}
            onClick={() => handleStrengthChange("structural", 60)}
          >
            Structural
          </Button>
        </div>
      </Label>
      <Label>
         <span>
          Infill Percentage <span className="unit-label">%</span>
        </span>

        <Input
          type="number"

          name="infill_percentage"

          value={data.infill_percentage}

          onChange={onChange}
        />
      </Label>
      <Label>
         <span>
          Estimated Print Time <span className="unit-label">Hrs</span>
        </span>

        <Input
          type="number"

          name="estimated_print_time_hours"

          value={data.estimated_print_time_hours}

          onChange={onChange}
        />
      </Label>
       <Label>
         <span>
          Weight of Supports <span className="unit-label">Grams</span>
        </span>

        <Input
          type="number"

          name="support_material_grams"

          value={data.support_material_grams}

          onChange={onChange}
        />
      </Label>
       <Label>
        Number of Copies

        <Input
          type="number"

          name="copy_quantity"

          value={data.copy_quantity}

          onChange={onChange}
        />
      </Label>
    </section>
  );
}

export default JobDetailsTab;