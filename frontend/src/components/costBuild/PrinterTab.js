"use client";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

/* data is the current printer information */
/* onChange is the function used when an input changes */
function PrinterTab({ data, onChange }) {
  return (
    <section>
      <h2>PRINTER INFORMATION</h2>
      <Label>
        Printer Model
        <Input
          type="text"
          // Tells handleFieldChange which field is changing
          name="model_name"
          // Gets the current value from formData
          value={data.model_name}
          // Calls handleFieldChange when the user types
          onChange={onChange}
        />
      </Label>
      <Label>
        <span>
          Power Consumption <span className="unit-label">Watts</span>
        </span>
        <Input
          type="number"
          name="power_consumption_watts"
          value={data.power_consumption_watts}
          onChange={onChange}
        />
      </Label>
      <Label>
        Number of Printers
        <Input
          type="number"
          name="number_of_printers"
          value={data.number_of_printers}
          onChange={onChange}
        />
      </Label>
      <Label>
        <span>
          Overhead Rate <span className="unit-label">%</span>
        </span>
        <Input
          type="number"
          name="overhead_rate"
          min={0}
          max={100}
          step="0.01"
          value={data.overhead_rate}
          onChange={onChange}
        />
      </Label>
    </section>
  );
}

export default PrinterTab;