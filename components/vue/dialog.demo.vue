<script setup lang="ts">
import Dialog from "./dialog.vue"
import Button from "./button.vue"
import Input from "./input.vue"
import Label from "./label.vue"
</script>
<template>
  <div
    style="
      width: 100%;
      min-width: 0;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      justify-items: center;
      gap: 12px;
      font-size: 14px;
      line-height: 20px;
    "
  >
    <Dialog
      trigger="Open Dialog"
      title="Edit profile"
      description="Make changes to your profile here. Click save when you're done."
    >
      <form method="dialog">
        <Label>
          Name
          <Input name="name" model-value="Pedro Duarte" />
        </Label>
        <Label>
          Username
          <Input name="username" model-value="@peduarte" />
        </Label>
        <footer>
          <Button variant="outline" value="cancel" type="submit">Cancel</Button>
          <Button value="confirm" type="submit">Save changes</Button>
        </footer>
      </form>
    </Dialog>
  </div>
</template>
