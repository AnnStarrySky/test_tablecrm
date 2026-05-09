import axios from "axios"
import { tokenStorage } from "./token"

export const api = axios.create({
  baseURL: "https://app.tablecrm.com/api/v1",
})

api.interceptors.request.use((config) => {
  const token = tokenStorage.get()

  if (token) {
    config.params = {
      ...config.params,
      token,
    }
  }

  return config
})