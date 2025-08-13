const accessTokenKey = 'YL_ACCESS_TOKEN'
const refreshTokenKey = 'YL_REFRESH_TOKEN'
const organizationKey = 'YL_ORGANIZATION'
const isChangeOrg = 'YL_ISCHANGEORG'

export function getToken() {
  return window.localStorage.getItem(accessTokenKey)
}

export function setToken(token) {
  window.localStorage.setItem(accessTokenKey, token)
}

export function removeToken() {
  return window.localStorage.removeItem(accessTokenKey)
}


export function getRefreshToken() {
  return window.localStorage.getItem(refreshTokenKey)
}

export function setRefreshToken(token) {
  window.localStorage.setItem(refreshTokenKey, token)
}

export function removeRefreshToken() {
  return window.localStorage.removeItem(refreshTokenKey)
}

export function getOrganization() {
  let org = window.localStorage.getItem(organizationKey) // || `{ "id": "", "label": "" }`
  return JSON.parse(org)
}

export function setOrganization(organization) {
  return window.localStorage.setItem(organizationKey, JSON.stringify(organization))
}

export function clearOrganization() {
  return window.localStorage.removeItem(organizationKey)
}


export function getIsChangeOrg() {
  return window.localStorage.getItem(isChangeOrg)
}


export function setIsChangeOrg(b) {
  return window.localStorage.setItem(isChangeOrg, b)
}