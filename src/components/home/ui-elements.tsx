import { useState } from "react"
import { IconArrowRight, IconChevronUp, IconSearch } from "@tabler/icons-react"
import { Card } from "@spanui/react/card"
import { CardContent } from "@spanui/react/card-content"
import { Button } from "@spanui/react/button"
import { ButtonGroup } from "@spanui/react/button-group"
import { Input } from "@spanui/react/input"
import { Textarea } from "@spanui/react/textarea"
import { RadioGroup } from "@spanui/react/radio-group"
import { Checkbox } from "@spanui/react/checkbox"
import { Switch } from "@spanui/react/switch"
import { Badge } from "@spanui/react/badge"
import { DropdownMenu } from "@spanui/react/dropdown-menu"
import { DropdownMenuItem } from "@spanui/react/dropdown-menu-item"
import { AlertDialog } from "@spanui/react/alert-dialog"

export function UIElements() {
  const [action, setAction] = useState("Button Group")
  const [selected, setSelected] = useState("Button")
  return (
    <Card className="elements">
      <CardContent className="flex flex-col gap-6">
        <div className="flex gap-2">
          {(["Button", "Secondary", "Outline"] as const).map((text, i) => (
            <Button
              key={text}
              variant={i === 0 ? "default" : i === 1 ? "secondary" : "outline"}
              aria-pressed={selected === text}
              onClick={() => setSelected(text)}
            >
              {text}
              {selected === text && <IconArrowRight size={16} />}
            </Button>
          ))}
        </div>
        <div className="relative">
          <Input placeholder="Name" aria-label="Name" />
          <IconSearch
            className="pointer-events-none absolute top-2 right-2.5 text-muted-foreground"
            size={16}
          />
        </div>
        <Textarea placeholder="Message" aria-label="Message" rows={2} />
        <div className="flex items-center gap-2">
          <Badge>Badge</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <RadioGroup
            orientation="horizontal"
            aria-label="Fruit preference"
            className="ml-auto"
          >
            <input
              type="radio"
              name="fruit"
              value="apple"
              defaultChecked
              aria-label="Apple"
            />
            <input
              type="radio"
              name="fruit"
              value="banana"
              aria-label="Banana"
            />
          </RadioGroup>
          <Checkbox defaultChecked aria-label="Enable email alerts" />
          <Switch defaultChecked aria-label="Enable compact notifications" />
        </div>
        <div className="flex items-center justify-between">
          <AlertDialog
            trigger="Alert Dialog"
            title="Allow accessory to connect?"
            description="Do you want to allow this accessory to connect to your device?"
          >
            <form method="dialog">
              <footer>
                <Button type="submit" variant="outline" value="cancel">
                  Don’t allow
                </Button>
                <Button type="submit" value="confirm">
                  Allow
                </Button>
              </footer>
            </form>
          </AlertDialog>
          <ButtonGroup aria-label="Quick actions">
            <Button
              variant="outline"
              onClick={() =>
                setAction(action === "Button Group" ? "Muted" : "Button Group")
              }
            >
              {action}
            </Button>
            <DropdownMenu
              trigger={<IconChevronUp size={15} />}
              size="icon"
              aria-label="Open quick actions"
            >
              {["Mute", "Archive", "Reset"].map((item, i) => (
                <DropdownMenuItem
                  key={item}
                  onClick={() =>
                    setAction(["Muted", "Archived", "Button Group"][i])
                  }
                >
                  {item}
                </DropdownMenuItem>
              ))}
            </DropdownMenu>
          </ButtonGroup>
        </div>
      </CardContent>
    </Card>
  )
}
