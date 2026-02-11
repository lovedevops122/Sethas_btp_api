import Setting from "../models/Setting.js"

export async function getSetting(key, defaultValue = null) {
  const setting = await Setting.findByPk(key)
  if (!setting) return defaultValue

  if (setting.type === "number") return Number(setting.value)
  if (setting.type === "boolean") return setting.value === "true"
  if (setting.type === "json") return JSON.parse(setting.value)

  return setting.value
}

export async function setSetting(key, value, type = "string") {
  await Setting.upsert({
    key,
    value: String(value),
    type,
  })
}
