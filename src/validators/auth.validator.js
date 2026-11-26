
import { z } from "zod";

// Validação para cadastro de usuário
export const cadastrarUsuarioSchema = z.object({
  nome: z.string()
    .trim()
    .min(3, "O nome deve ter pelo menos 3 caracteres"),

  email: z.string()
    .trim()
    .email("Informe um e-mail válido"),

  senha: z.string()
    .min(8, "A senha deve ter pelo menos 8 caracteres")
});

// Validação para login
export const loginSchema = z.object({
  email: z.string()
    .trim()
    .email("Informe um e-mail válido"),

  senha: z.string()
    .min(1, "Informe a senha")
});

// Validação para solicitar recuperação de senha
export const solicitarRecuperacaoSchema = z.object({
  email: z.string()
    .trim()
    .email("Informe um e-mail válido")
});

// Validação para redefinir a senha
export const redefinirSenhaSchema = z.object({
  token: z.string()
    .min(1, "Informe o token de recuperação"),

  novaSenha: z.string()
    .min(8, "A nova senha deve ter pelo menos 8 caracteres")
});
