import * as React from "react"

import { Direction } from "./direction"
import { Card } from "./card"
import { CardHeader } from "./card-header"
import { CardTitle } from "./card-title"
import { CardDescription } from "./card-description"
import { CardAction } from "./card-action"
import { CardContent } from "./card-content"
import { CardFooter } from "./card-footer"
import { Button } from "./button"
import { Input } from "./input"
import { Label } from "./label"

const styles = /* CSS */ `
.login-demo {
  width: min(100%, 384px);
}
.login-demo form {
  display: grid;
  gap: 24px;
}
.login-demo label { display: block; }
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
.login-demo input {margin-top:8px}
.login-demo footer {
  flex-direction: column;
}
.login-demo footer button {
  width: 100%;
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
      <Direction dir="rtl" lang="ar">
        <Card className="login-demo">
          <CardHeader>
            <CardTitle>تسجيل الدخول إلى حسابك</CardTitle>
            <CardDescription>
              أدخل بريدك الإلكتروني أدناه لتسجيل الدخول إلى حسابك
            </CardDescription>
            <CardAction>
              <Button variant="link" type="button">
                إنشاء حساب
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <form id="login" method="dialog">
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
                <div
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
                  <Label htmlFor="password">كلمة المرور</Label>
                  <a href="#reset">نسيت كلمة المرور؟</a>
                </div>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                />
              </div>
            </form>
          </CardContent>
          <CardFooter>
            <Button form="login" type="submit">
              تسجيل الدخول
            </Button>
            <Button variant="outline" type="button">
              تسجيل الدخول باستخدام Google
            </Button>
          </CardFooter>
        </Card>
      </Direction>
    </div>
  )
}
