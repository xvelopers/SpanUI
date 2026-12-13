<script setup lang="ts">
import Direction from "./direction.vue"
import Card from "./card.vue"
import CardHeader from "./card-header.vue"
import CardTitle from "./card-title.vue"
import CardDescription from "./card-description.vue"
import CardAction from "./card-action.vue"
import CardContent from "./card-content.vue"
import CardFooter from "./card-footer.vue"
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
    <Direction dir="rtl" lang="ar">
      <Card class="login-demo">
        <CardHeader>
          <CardTitle>تسجيل الدخول إلى حسابك</CardTitle>
          <CardDescription
            >أدخل بريدك الإلكتروني أدناه لتسجيل الدخول إلى
            حسابك</CardDescription
          >
          <CardAction
            ><Button variant="link" type="button">
              إنشاء حساب
            </Button></CardAction
          >
        </CardHeader>
        <CardContent
          ><form id="login" method="dialog">
            <Label>
              البريد الإلكتروني
              <Input
                type="email"
                placeholder="m@example.com"
                autoComplete="email"
                required
              />
            </Label>
            <div>
              <div style="display: flex; justify-content: space-between">
                <Label for="password">كلمة المرور</Label>
                <a href="#reset">نسيت كلمة المرور؟</a>
              </div>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </div></form
        ></CardContent>
        <CardFooter>
          <Button form="login" type="submit">تسجيل الدخول</Button>
          <Button variant="outline" type="button">
            تسجيل الدخول باستخدام Google
          </Button>
        </CardFooter>
      </Card>
    </Direction>
  </div>
</template>

<style>
.login-demo {
  width: min(100%, 384px);
}
.login-demo form {
  display: grid;
  gap: 24px;
}
.login-demo label {
  display: block;
}
.login-demo form > div > div {
  align-items: center;
}
.login-demo a {
  color: inherit;
  text-decoration: none;
}
.login-demo a:hover,
.login-demo header button:hover {
  text-decoration: underline;
}
.login-demo input {
  margin-top: 8px;
}
.login-demo footer {
  flex-direction: column;
}
.login-demo footer button {
  width: 100%;
}
</style>
