<script setup>
import { ref } from "vue"
import Select from "./select.vue"
import Table from "./table.vue"
import Input from "./input.vue"
import Button from "./button.vue"
import Checkbox from "./checkbox.vue"
import Combobox from "./combobox.vue"
import { useForm } from "./use-form"

const { statuses, invoices } = window
const status = ref("All")
const delivery = ref(false)
const cities = ref([])
window.cities.then((values) => {
  cities.value = values
})
const customer = useForm({ submit: window.save })
const checkout = useForm({ submit: window.save })
</script>
<template>
  <Select aria-label="Status" :items="statuses" v-model="status" />
  <Table
    ><table>
      <tbody>
        <tr
          v-for="row in invoices.filter(
            (row) => status === 'All' || row.status === status
          )"
          :key="row.id"
        >
          <td>{{ row.id }}</td>
          <td>{{ row.status }}</td>
        </tr>
      </tbody>
    </table></Table
  >
  <form :ref="customer.ref">
    <Input name="customer" required />
    <Combobox>
      <input role="combobox" name="city" aria-label="City" required />
      <div role="listbox" popover="auto" aria-label="Cities">
        <div v-for="city in cities" :key="city" role="option">{{ city }}</div>
        <div data-empty="" hidden>Loading</div>
      </div>
    </Combobox>
    <Button type="submit">Save</Button>
  </form>
  <form :ref="checkout.ref">
    <Checkbox
      v-model:checked="delivery"
      name="delivery"
      aria-label="Delivery"
    />
    <Input v-if="delivery" name="address" required />
    <Button type="submit">Order</Button>
  </form>
</template>
