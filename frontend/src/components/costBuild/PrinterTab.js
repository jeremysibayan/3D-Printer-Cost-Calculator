import React from "react";

/* data is the current printer information */
/* onChange is the function used when an input changes */
function PrinterTab({ data, onChange }) {
  return (
    <section>
      <h2>Printer Information</h2>
      <label>
        Printer Model

        <input
          type="text"

          // Tells handleFieldChange which field is changing
          name="model_name"

          // Gets the current value from formData
          value={data.model_name}

          // Calls handleFieldChange when the user types
          onChange={onChange}
        />
      </label>
      <label>
        Power Consumption (Watts)

        <input
          type="number"

          name="power_consumption_watts"

          value={data.power_consumption_watts}

          onChange={onChange}
        />
      </label>
      <label>
        Number of Printers

        <input
          type="number"

          name="number_of_printers"

          value={data.number_of_printers}

          onChange={onChange}
        />
      </label>
      <label>
        Overhead Rate

        <input
          type="number"

          name="overhead_rate"

          value={data.overhead_rate}

          onChange={onChange}
        />
      </label>
    </section>
  );
}

export default PrinterTab;