import jwt from "jsonwebtoken"
import { config } from "../config/env.js"

export const generateAccessToken = (userId) => {
  return jwt.sign({ userId }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  })
}

export const generateRefreshToken = (userId) => {
  return jwt.sign({ userId }, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn,
  })
}

export const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, config.jwt.secret)
  } catch (error) {
    throw new Error("Invalid access token")
  }
}

export const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, config.jwt.refreshSecret)
  } catch (error) {
    throw new Error("Invalid refresh token")
  }
}

export default {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
}
