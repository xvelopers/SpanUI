import * as React from "react"

import { Table } from "./table"

const styles = /* CSS */ `
.invoices tr > :last-child {
  text-align: end;
  font-weight: 500;
}
.invoices td:first-child {
  font-weight: 500;
}
.invoices tfoot tr {
  border-bottom: 0;
}
`

export default function Example() {
  return (
    <div
      style={{
        width: "100%",
        minWidth: "0",
        display: "grid",
        gridTemplateColumns: "minmax(0,1fr)",
        justifyItems: "center",
        gap: "12px",
        fontSize: "14px",
        lineHeight: "20px",
      }}
    >
      <style>{styles}</style>
      <Table style={{ maxWidth: "558px" }}>
        <table className="invoices">
          <caption>A list of your recent invoices.</caption>
          <thead>
            <tr>
              <th style={{ width: "100px" }}>Invoice</th>
              <th>Status</th>
              <th>Method</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>INV001</td>
              <td>Paid</td>
              <td>Credit Card</td>
              <td>$250.00</td>
            </tr>
            <tr>
              <td>INV002</td>
              <td>Pending</td>
              <td>PayPal</td>
              <td>$150.00</td>
            </tr>
            <tr>
              <td>INV003</td>
              <td>Unpaid</td>
              <td>Bank Transfer</td>
              <td>$350.00</td>
            </tr>
            <tr>
              <td>INV004</td>
              <td>Paid</td>
              <td>Credit Card</td>
              <td>$450.00</td>
            </tr>
            <tr>
              <td>INV005</td>
              <td>Paid</td>
              <td>PayPal</td>
              <td>$550.00</td>
            </tr>
            <tr>
              <td>INV006</td>
              <td>Pending</td>
              <td>Bank Transfer</td>
              <td>$200.00</td>
            </tr>
            <tr>
              <td>INV007</td>
              <td>Unpaid</td>
              <td>Credit Card</td>
              <td>$300.00</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3}>Total</td>
              <td>$2,250.00</td>
            </tr>
          </tfoot>
        </table>
      </Table>
    </div>
  )
}
