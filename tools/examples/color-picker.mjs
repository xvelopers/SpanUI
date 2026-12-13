export default {
  "color-picker": {
    circular: {
      body: '<ColorPicker aria-label="Accent color" defaultValue="#0d9488" variant="circle" />',
      vue: '<ColorPicker aria-label="Accent color" model-value="#0d9488" variant="circle" />',
    },
    inline: {
      height: 380,
      body: '<ColorPicker aria-label="Accent color" defaultValue="#7c3aed" variant="inline" />',
      vue: '<ColorPicker aria-label="Accent color" model-value="#7c3aed" variant="inline" />',
    },
    native: {
      body: '<ColorPicker aria-label="Accent color" defaultValue="#db2777" native />',
      vue: '<ColorPicker aria-label="Accent color" model-value="#db2777" native />',
    },
    "swatch-only": {
      body: '<ColorPicker aria-label="Highlight color" defaultValue="#2563eb" variant="swatch" />',
      vue: '<ColorPicker aria-label="Highlight color" model-value="#2563eb" variant="swatch" />',
    },
    controlled: {
      client: true,
      reactSetup: 'const [color, setColor] = React.useState("#0d9488")',
      vueSetup: 'import { ref } from "vue"\nconst color = ref("#0d9488")',
      body: '<ColorPicker aria-label="Brand color" value={color} onValueChange={setColor} /><output>{color}</output>',
      vue: '<ColorPicker aria-label="Brand color" v-model="color" /><output>{{ color }}</output>',
    },
    disabled: {
      body: '<ColorPicker aria-label="Locked color" defaultValue="#e11d48" disabled />',
      vue: '<ColorPicker aria-label="Locked color" model-value="#e11d48" disabled />',
    },
  },
}
