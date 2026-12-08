export const passwordPolicyMessage = 'Şifrə ən az 12 simvol olmalı, böyük və kiçik hərf, rəqəm və xüsusi simvol daxil etməlidir.'

export function isStrongPassword(password) {
  return password.length >= 12
    && /[a-z]/.test(password)
    && /[A-Z]/.test(password)
    && /\d/.test(password)
    && /[^a-zA-Z\d]/.test(password)
}
