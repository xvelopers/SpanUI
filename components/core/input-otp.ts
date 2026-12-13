export function otpPattern(length: number, alphanumeric = false) {
  return (alphanumeric ? "[a-zA-Z0-9]{" : "[0-9]{") + length + "}"
}

export function otpValue(input: string, length: number, alphanumeric = false) {
  return input
    .replace(alphanumeric ? /[^a-zA-Z0-9]/g : /\D/g, "")
    .slice(0, length)
}
