import * as React from "react"
import { createRoot } from "react-dom/client"

import { Button } from "./button"
import { Checkbox } from "./checkbox"
import { Combobox } from "./combobox"
import { Input } from "./input"
import { Select } from "./select"
import { Table } from "./table"
import { useForm } from "./use-form"

function App() {
  const [status, setStatus] = React.useState("All")
  const [cities, setCities] = React.useState([])
  const [delivery, setDelivery] = React.useState(false)
  const customer = useForm({ submit: window.save })
  const checkout = useForm({ submit: window.save })
  React.useEffect(() => {
    window.cities.then(setCities)
  }, [])
  return (
    <>
      <Select
        aria-label="Status"
        items={window.statuses}
        value={status}
        onValueChange={setStatus}
      />
      <Table>
        <table>
          <tbody>
            {window.invoices
              .filter((row) => status === "All" || row.status === status)
              .map((row) => (
                <tr key={row.id}>
                  <td>{row.id}</td>
                  <td>{row.status}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </Table>
      <form ref={customer.ref}>
        <Input name="customer" required />
        <Combobox>
          <input role="combobox" name="city" aria-label="City" required />
          <div role="listbox" popover="auto" aria-label="Cities">
            {cities.map((city) => (
              <div key={city} role="option">
                {city}
              </div>
            ))}
            <div data-empty="" hidden>
              Loading
            </div>
          </div>
        </Combobox>
        <Button type="submit">Save</Button>
      </form>
      <form ref={checkout.ref}>
        <Checkbox
          checked={delivery}
          onCheckedChange={setDelivery}
          name="delivery"
          aria-label="Delivery"
        />
        {delivery && <Input name="address" required />}
        <Button type="submit">Order</Button>
      </form>
    </>
  )
}

createRoot(document.querySelector("main")).render(<App />)
