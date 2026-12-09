export const MENSAJE_CONTRASENA = 'La contraseña debe tener entre 8 y 128 caracteres, con letras y números.'

export const contrasenaValida = (password: string) =>
  password.length >= 8 && password.length <= 128 && /[a-zA-Z]/.test(password) && /\d/.test(password)
